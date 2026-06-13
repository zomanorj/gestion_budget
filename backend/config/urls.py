from django.contrib import admin
from django.urls import include, path
from rest_framework.routers import DefaultRouter

from finance.views import AuthViewSet, BudgetViewSet, CategoryViewSet, DashboardView, StatisticsView, TransactionViewSet


router = DefaultRouter()
router.register("auth", AuthViewSet, basename="auth")
router.register("categories", CategoryViewSet, basename="category")
router.register("transactions", TransactionViewSet, basename="transaction")
router.register("budgets", BudgetViewSet, basename="budget")

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include(router.urls)),
    path("api/dashboard/", DashboardView.as_view(), name="dashboard"),
    path("api/statistics/", StatisticsView.as_view(), name="statistics"),
]
