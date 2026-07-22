from django.contrib import admin

from .models import Service

@admin.register(Service)
class ServiceAdmin(admin.ModelAdmin):
    list_display = (
        "title",
        "is_active",
        "price",
        "order",
        "created_at",
    )

    list_editable = (
        "is_active",
        "order",
    )

    list_filter = (
        "is_active",
        "created_at",
    )

    search_fields = (
        "title",
        "short_description",
    )

    readonly_fields = (
        "slug",
        "created_at",
        "updated_at",
    )

    fieldsets = (
        (
            "Service Information",
            {
                "fields": (
                    "title",
                    "title_slug",
                    "slug",
                    "short_description",
                    "description",
                    "icon",
                )
            },
        ),
        (
            "Pricing",
            {
                "fields": (
                    "price",
                )
            },
        ),
        (
            "Settings",
            {
                "fields": (
                    "is_active",
                    "order",
                )
            },
        ),
        (
            "Dates",
            {
                "fields": (
                    "created_at",
                    "updated_at",
                )
            },
        ),
    )