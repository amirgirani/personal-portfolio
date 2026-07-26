from django.db.models import QuerySet
from django.utils import timezone

from rest_framework import generics
from rest_framework.permissions import AllowAny

from .models import Post
from .serializer import PostDetailSerializer,PostlistSerializer


class PostListView(generics.ListAPIView):
    serializer_class = PostlistSerializer
    permission_classes = [AllowAny]

    def get_queryset(self) -> QuerySet:
        queryset = (
            Post.objects.filter(
                status=Post.Status.PUBLISHED,
                published_at__lte=timezone.now(),
            )
            .select_related("category")
            .order_by("-published_at")
        )

        category = self.request.query_params.get("category")

        if category:
            queryset = queryset.filter(category__slug=category)

        search = self.request.query_params.get("search")

        if search:
            queryset = queryset.filter(title__icontains=search)

        return queryset


class PostDetailView(generics.RetrieveAPIView):
    serializer_class = PostDetailSerializer
    permission_classes = [AllowAny]
    lookup_field = "slug"

    def get_queryset(self) -> QuerySet:
        return (
            Post.objects.filter(
                status=Post.Status.PUBLISHED,
                published_at__lte=timezone.now(),
            )
            .select_related("category")
        )