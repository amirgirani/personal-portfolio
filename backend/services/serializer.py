from rest_framework import serializers

from .models import Service


class ServiceListSerializer(serializers.ModelSerializer):
    class Meta:
        model = Service
        fields = (
            "id",
            "title",
            "slug",
            "short_description",
            "icon",
            "price",
        )


class ServiceDetailSerializer(serializers.ModelSerializer):
    class Meta:
        model = Service
        fields = (
            "id",
            "title",
            "slug",
            "short_description",
            "description",
            "icon",
            "price",
            "created_at",
        )