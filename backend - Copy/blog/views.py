from django.db.models import QuerySet
from django.utils import timezone

from rest_framework import generics
from rest_framework.permissions import AllowAny

from .models import Post
from .serializer import PostDetailSerializer,PostlistSerializer
from drf_spectacular.utils import extend_schema,OpenApiParameter,OpenApiResponse,OpenApiTypes
@extend_schema(
    tags=["Blog"],
    summary="List published blog posts",
    description="""
Returns a list of all published blog posts.

Supports searching by title and filtering by category slug.
""",
    parameters=[
        OpenApiParameter(
            name="category",
            type=OpenApiTypes.STR,
            location=OpenApiParameter.QUERY,
            description="Filter posts by category slug.",
            required=False,
        ),
        OpenApiParameter(
            name="search",
            type=OpenApiTypes.STR,
            location=OpenApiParameter.QUERY,
            description="Search posts by title.",
            required=False,
        ),
    ],
    responses={
        200: PostlistSerializer(many=True),
    },
)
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

@extend_schema(
    tags=["Blog"],
    summary="Retrieve blog post",
    description="""
Returns the complete details of a published blog post.

The post is retrieved using its slug.
""",
    parameters=[
        OpenApiParameter(
            name="slug",
            type=OpenApiTypes.STR,
            location=OpenApiParameter.PATH,
            description="Blog post slug.",
        ),
    ],
    responses={
        200: PostDetailSerializer,
        404: OpenApiResponse(description="Post not found"),
    },
)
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