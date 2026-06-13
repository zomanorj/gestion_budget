from datetime import date, datetime

from django.db.models import Q, Sum
from django.db.models.functions import Coalesce
from rest_framework import mixins, status, viewsets
from rest_framework.authtoken.models import Token
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Budget, Category, Transaction
from .serializers import (
    BudgetSerializer,
    CategorySerializer,
    LoginSerializer,
    SignupSerializer,
    TransactionSerializer,
    UserSerializer,
)


def parse_month(value):
    if not value:
        today = date.today()
        return today.year, today.month
    try:
        parsed = datetime.strptime(value, "%Y-%m")
        return parsed.year, parsed.month
    except ValueError:
        today = date.today()
        return today.year, today.month


class AuthViewSet(viewsets.GenericViewSet):
    queryset = Token.objects.none()

    def get_permissions(self):
        if self.action in {"signup", "login"}:
            return [AllowAny()]
        return super().get_permissions()

    @action(detail=False, methods=["post"], permission_classes=[AllowAny])
    def signup(self, request):
        serializer = SignupSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        token = Token.objects.get(user=user)
        return Response({"token": token.key, "user": UserSerializer(user).data}, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=["post"], permission_classes=[AllowAny])
    def login(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data["user"]
        token, _ = Token.objects.get_or_create(user=user)
        return Response({"token": token.key, "user": UserSerializer(user).data})

    @action(detail=False, methods=["post"])
    def logout(self, request):
        Token.objects.filter(user=request.user).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(detail=False, methods=["get"])
    def me(self, request):
        return Response(UserSerializer(request.user).data)


class OwnerQuerySetMixin:
    def get_queryset(self):
        return self.queryset.filter(owner=self.request.user)

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)


class CategoryViewSet(OwnerQuerySetMixin, viewsets.ModelViewSet):
    serializer_class = CategorySerializer
    queryset = Category.objects.all()
    search_fields = ("name", "description")
    ordering_fields = ("name", "category_type", "created_at")
    ordering = ("name",)


class TransactionViewSet(OwnerQuerySetMixin, viewsets.ModelViewSet):
    serializer_class = TransactionSerializer
    queryset = Transaction.objects.select_related("category").all()
    search_fields = ("title", "notes", "category__name")
    ordering_fields = ("title", "amount", "date", "transaction_type", "created_at")
    ordering = ("-date", "-created_at")

    def get_queryset(self):
        queryset = super().get_queryset()
        category_id = self.request.query_params.get("category")
        start_date = self.request.query_params.get("start_date")
        end_date = self.request.query_params.get("end_date")
        transaction_type = self.request.query_params.get("transaction_type")
        month = self.request.query_params.get("month")

        if category_id:
            queryset = queryset.filter(category_id=category_id)
        if start_date:
            queryset = queryset.filter(date__gte=start_date)
        if end_date:
            queryset = queryset.filter(date__lte=end_date)
        if transaction_type:
            queryset = queryset.filter(transaction_type=transaction_type)
        if month:
            year, month_value = parse_month(month)
            queryset = queryset.filter(date__year=year, date__month=month_value)
        return queryset


class BudgetViewSet(OwnerQuerySetMixin, viewsets.ModelViewSet):
    serializer_class = BudgetSerializer
    queryset = Budget.objects.select_related("category").all()
    ordering_fields = ("month", "amount", "category__name", "created_at")
    ordering = ("-month", "category__name")

    def get_queryset(self):
        queryset = super().get_queryset()
        month = self.request.query_params.get("month")
        if month:
            year, month_value = parse_month(month)
            queryset = queryset.filter(month__year=year, month__month=month_value)
        return queryset


class DashboardView(APIView):
    def get(self, request):
        today = date.today()
        transactions = Transaction.objects.filter(owner=request.user)
        monthly = transactions.filter(date__year=today.year, date__month=today.month)

        income_month = monthly.filter(transaction_type=Transaction.INCOME).aggregate(
            total=Coalesce(Sum("amount"), 0)
        )["total"]
        expense_month = monthly.filter(transaction_type=Transaction.EXPENSE).aggregate(
            total=Coalesce(Sum("amount"), 0)
        )["total"]

        total_income = transactions.filter(transaction_type=Transaction.INCOME).aggregate(
            total=Coalesce(Sum("amount"), 0)
        )["total"]
        total_expense = transactions.filter(transaction_type=Transaction.EXPENSE).aggregate(
            total=Coalesce(Sum("amount"), 0)
        )["total"]

        expenses_by_category = list(
            monthly.filter(transaction_type=Transaction.EXPENSE, category__isnull=False)
            .values("category__id", "category__name", "category__color")
            .annotate(total=Sum("amount"))
            .order_by("-total")
        )

        recent_transactions = TransactionSerializer(monthly.select_related("category")[:5], many=True).data

        return Response(
            {
                "summary": {
                    "balance": total_income - total_expense,
                    "income_month": income_month,
                    "expense_month": expense_month,
                    "savings_month": income_month - expense_month,
                },
                "expenses_by_category": expenses_by_category,
                "recent_transactions": recent_transactions,
            }
        )


class StatisticsView(APIView):
    def get(self, request):
        month = request.query_params.get("month")
        year, month_value = parse_month(month)
        monthly_transactions = Transaction.objects.filter(owner=request.user, date__year=year, date__month=month_value)

        income = monthly_transactions.filter(transaction_type=Transaction.INCOME).aggregate(
            total=Coalesce(Sum("amount"), 0)
        )["total"]
        expenses = monthly_transactions.filter(transaction_type=Transaction.EXPENSE).aggregate(
            total=Coalesce(Sum("amount"), 0)
        )["total"]

        categories = list(
            monthly_transactions.filter(transaction_type=Transaction.EXPENSE, category__isnull=False)
            .values("category__name", "category__color")
            .annotate(total=Sum("amount"))
            .order_by("-total")
        )

        budgets = Budget.objects.filter(owner=request.user, month__year=year, month__month=month_value).select_related("category")
        budget_data = BudgetSerializer(budgets, many=True, context={"request": request}).data

        monthly_breakdown = []
        for current_month in range(1, 13):
            items = Transaction.objects.filter(owner=request.user, date__year=year, date__month=current_month)
            monthly_breakdown.append(
                {
                    "month": date(year, current_month, 1).strftime("%b"),
                    "income": items.filter(transaction_type=Transaction.INCOME).aggregate(total=Coalesce(Sum("amount"), 0))[
                        "total"
                    ],
                    "expense": items.filter(transaction_type=Transaction.EXPENSE).aggregate(total=Coalesce(Sum("amount"), 0))[
                        "total"
                    ],
                }
            )

        return Response(
            {
                "selected_month": f"{year:04d}-{month_value:02d}",
                "summary": {
                    "income": income,
                    "expenses": expenses,
                    "net": income - expenses,
                },
                "expenses_by_category": categories,
                "budget_progress": budget_data,
                "monthly_breakdown": monthly_breakdown,
            }
        )
