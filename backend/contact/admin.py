from django.contrib import admin

from .models import Contact


@admin.register(Contact)
class ContactAdmin(admin.ModelAdmin):
    list_display = (
        "full_name",
        "phone",
        "email",
        "telegram_username",
        "status",
        "is_read",
        "created_at",
    )

    list_filter = (
        "status",
        "is_read",
        "created_at",
    )

    search_fields = (
        "full_name",
        "phone",
        "email",
        "telegram_username",
        "subject",
        "message",
    )

    readonly_fields = (
        "created_at",
        "updated_at",
        "replied_at",
    )

    list_editable = (
        "status",
        "is_read",
    )

    ordering = (
        "-created_at",
    )

    date_hierarchy = "created_at"

    fieldsets = (
        (
            "Customer Information",
            {
                "fields": (
                    "full_name",
                    "phone",
                    "email",
                    "telegram_username",
                )
            },
        ),
        (
            "Message",
            {
                "fields": (
                    "subject",
                    "message",
                )
            },
        ),
        (
            "Management",
            {
                "fields": (
                    "status",
                    "is_read",
                    "replied_at",
                )
            },
        ),
        (
            "Timestamps",
            {
                "classes": ("collapse",),
                "fields": (
                    "created_at",
                    "updated_at",
                ),
            },
        ),
    )

    actions = (
        "mark_as_read",
        "mark_as_unread",
        "mark_as_replied",
        "mark_as_closed",
    )

    @admin.action(description="Mark selected contacts as read")
    def mark_as_read(self, request, queryset):
        queryset.update(is_read=True)

    @admin.action(description="Mark selected contacts as unread")
    def mark_as_unread(self, request, queryset):
        queryset.update(is_read=False)

    @admin.action(description="Mark selected contacts as replied")
    def mark_as_replied(self, request, queryset):
        queryset.update(status=Contact.Status.REPLIED)

    @admin.action(description="Mark selected contacts as closed")
    def mark_as_closed(self, request, queryset):
        queryset.update(status=Contact.Status.CLOSED)