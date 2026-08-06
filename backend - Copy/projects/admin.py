from django.contrib import admin
from .models import Technology,Project

# Register your models here.

@admin.register(Technology)
class TechnologyAdmin(admin.ModelAdmin):
    list_display = ("id","name","slug","created_at",)
    search_fields = ("name",)
    readonly_fields = ("slug","created_at","updated_at")

@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ("id","title","status","is_featured","order","created_at",)
    list_filter = ("status","is_featured","created_at")
    list_editable = ("status",)
    search_fields = (
        "title",
        "short_description",
    )

    filter_horizontal = (
        "technologies",
    )

    readonly_fields = (
        "slug",
        "created_at",
        "updated_at",
    )

    fieldsets = (
        (
            "Project Information",
            {
                "fields": (
                    "title",
                    "title_slug",
                    "slug",
                    "short_description",
                    "description",
                    "thumbnail",
                )
            },
        ),
        (
            "Links",
            {
                "fields": (
                    "proj_url",
                )
            },
        ),
        (
            "Technology",
            {
                "fields": (
                    "technologies",
                )
            },
        ),
        (
            "Settings",
            {
                "fields": (
                    "status",
                    "is_featured",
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
