from django.contrib.auth import authenticate
from django.db.models import Sum
from rest_framework import serializers
from rest_framework.authtoken.models import Token

from .models import Budget, Category, Transaction, User


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ("id", "username", "email", "first_name", "last_name")


class SignupSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    confirm_password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = User
        fields = ("username", "email", "first_name", "last_name", "password", "confirm_password")

    def validate(self, attrs):
        if attrs["password"] != attrs["confirm_password"]:
            raise serializers.ValidationError({"confirm_password": "Les mots de passe ne correspondent pas."})
        return attrs

    def create(self, validated_data):
        validated_data.pop("confirm_password")
        password = validated_data.pop("password")
        user = User(**validated_data)
        user.set_password(password)
        user.save()
        Token.objects.create(user=user)
        return user


class LoginSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        user = authenticate(username=attrs.get("username"), password=attrs.get("password"))
        if not user:
            raise serializers.ValidationError("Identifiants invalides.")
        attrs["user"] = user
        return attrs


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ("id", "name", "description", "color", "category_type", "created_at")
        read_only_fields = ("id", "created_at")


class TransactionSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source="category.name", read_only=True)
    category_color = serializers.CharField(source="category.color", read_only=True)

    class Meta:
        model = Transaction
        fields = (
            "id",
            "title",
            "notes",
            "amount",
            "transaction_type",
            "date",
            "category",
            "category_name",
            "category_color",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "created_at", "updated_at", "category_name", "category_color")

    def validate_category(self, category):
        user = self.context["request"].user
        if category and category.owner != user:
            raise serializers.ValidationError("Cette catégorie ne vous appartient pas.")
        return category

    def validate_amount(self, value):
        if value <= 0:
            raise serializers.ValidationError("Le montant doit être supérieur à zéro.")
        return value

    def validate(self, attrs):
        category = attrs.get("category", getattr(self.instance, "category", None))
        tx_type = attrs.get("transaction_type", getattr(self.instance, "transaction_type", None))
        if category and tx_type and category.category_type != tx_type:
            raise serializers.ValidationError({"category": "La catégorie doit correspondre au type de transaction."})
        return attrs


class BudgetSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source="category.name", read_only=True)
    category_color = serializers.CharField(source="category.color", read_only=True)
    spent = serializers.SerializerMethodField()
    remaining = serializers.SerializerMethodField()
    usage_percentage = serializers.SerializerMethodField()

    class Meta:
        model = Budget
        fields = (
            "id",
            "category",
            "category_name",
            "category_color",
            "month",
            "amount",
            "spent",
            "remaining",
            "usage_percentage",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "created_at", "updated_at", "spent", "remaining", "usage_percentage")

    def validate_category(self, category):
        user = self.context["request"].user
        if category.owner != user:
            raise serializers.ValidationError("Cette catégorie ne vous appartient pas.")
        if category.category_type != Category.EXPENSE:
            raise serializers.ValidationError("Le budget doit cibler une catégorie de dépense.")
        return category

    def get_spent(self, obj):
        total = obj.category.transactions.filter(
            owner=obj.owner,
            transaction_type=Transaction.EXPENSE,
            date__year=obj.month.year,
            date__month=obj.month.month,
        ).aggregate(total=Sum("amount"))["total"] or 0
        return total

    def get_remaining(self, obj):
        spent = self.get_spent(obj)
        return obj.amount - spent

    def get_usage_percentage(self, obj):
        spent = self.get_spent(obj)
        if obj.amount == 0:
            return 0
        return round((spent / obj.amount) * 100, 2)
