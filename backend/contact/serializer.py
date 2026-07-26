from rest_framework import serializers

from .models import Contact


class ContactCreateSerializer(serializers.ModelSerializer):
    """
    Public serializer.
    Used for submitting contact messages.
    """

    class Meta:
        model = Contact
        fields = (
            "id",
            "full_name",
            "phone",
            "email",
            "telegram_username",
            "subject",
            "message",
        )

        read_only_fields = ("id",)


class ContactListSerializer(serializers.ModelSerializer):
    """
    Admin serializer for listing messages.
    """

    class Meta:
        model = Contact
        fields = (
            "id",
            "full_name",
            "phone",
            "email",
            "telegram_username",
            "subject",
            "status",
            "is_read",
            "created_at",
        )

        read_only_fields = fields


class ContactAdminSerializer(serializers.ModelSerializer):
    """
    Admin serializer for retrieving and updating a message.
    """

    class Meta:
        model = Contact
        fields = (
            "id",
            "full_name",
            "phone",
            "email",
            "telegram_username",
            "subject",
            "message",
            "status",
            "is_read",
            "replied_at",
            "created_at",
            "updated_at",
        )

        read_only_fields = (
            "id",
            "created_at",
            "updated_at",
            "replied_at",
        )