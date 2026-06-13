from decimal import Decimal

from django.contrib.auth.models import AbstractUser
from django.core.exceptions import ValidationError
from django.db import models
from django.utils import timezone


class User(AbstractUser):
    email = models.EmailField(unique=True)

    REQUIRED_FIELDS = ["email"]

    def __str__(self):
        return self.username


class Category(models.Model):
    EXPENSE = "expense"
    INCOME = "income"
    CATEGORY_TYPES = [
        (EXPENSE, "Depense"),
        (INCOME, "Revenu"),
    ]

    owner = models.ForeignKey(User, on_delete=models.CASCADE, related_name="categories")
    name = models.CharField(max_length=120)
    description = models.CharField(max_length=255, blank=True)
    color = models.CharField(max_length=7, default="#0d6efd")
    category_type = models.CharField(max_length=10, choices=CATEGORY_TYPES, default=EXPENSE)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["name"]
        unique_together = ("owner", "name", "category_type")

    def __str__(self):
        return self.name


class Transaction(models.Model):
    EXPENSE = "expense"
    INCOME = "income"
    TRANSACTION_TYPES = [
        (EXPENSE, "Depense"),
        (INCOME, "Revenu"),
    ]

    owner = models.ForeignKey(User, on_delete=models.CASCADE, related_name="transactions")
    category = models.ForeignKey(Category, on_delete=models.SET_NULL, null=True, related_name="transactions")
    title = models.CharField(max_length=150)
    notes = models.TextField(blank=True)
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    transaction_type = models.CharField(max_length=10, choices=TRANSACTION_TYPES)
    date = models.DateField(default=timezone.localdate)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-date", "-created_at"]

    def clean(self):
        if self.amount <= Decimal("0"):
            raise ValidationError({"amount": "Le montant doit être supérieur à zéro."})
        if self.category and self.category.category_type != self.transaction_type:
            raise ValidationError({"category": "La catégorie doit correspondre au type de transaction."})

    def __str__(self):
        return self.title


class Budget(models.Model):
    owner = models.ForeignKey(User, on_delete=models.CASCADE, related_name="budgets")
    category = models.ForeignKey(Category, on_delete=models.CASCADE, related_name="budgets")
    month = models.DateField()
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-month", "category__name"]
        unique_together = ("owner", "category", "month")

    def clean(self):
        if self.category.category_type != Category.EXPENSE:
            raise ValidationError({"category": "Un budget mensuel ne peut etre defini que pour une categorie de depense."})
        if self.amount <= Decimal("0"):
            raise ValidationError({"amount": "Le budget doit être supérieur à zéro."})
        self.month = self.month.replace(day=1)

    def save(self, *args, **kwargs):
        self.full_clean()
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.category.name} - {self.month:%Y-%m}"
