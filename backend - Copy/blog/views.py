from django.db.models import QuerySet, Count, Q
from django.utils import timezone

from rest_framework import generics
from rest_framework.permissions import AllowAny

from .models import Post, Category
from .serializer import PostDetailSerializer, PostlistSerializer, CategorySerializer
from drf_spectacular.utils import extend_schema,OpenApiParameter,OpenApiResponse,OpenApiTypes
@extend_schema(
    tags=["Blog"],
    summary="List published blog posts",
    description="""
Returns a list of all published blog posts.

Supports searching by title, excerpt, content or category, and filtering by category slug.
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
            queryset = queryset.filter(
                Q(title__icontains=search)
                | Q(excerpt__icontains=search)
                | Q(content__icontains=search)
                | Q(category__title__icontains=search)
            )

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
@extend_schema(
    tags=["Blog"],
    summary="List blog categories",
    description="""
Returns all blog categories with the count of published posts in each.
""",
    responses={
        200: CategorySerializer(many=True),
    },
)
class CategoryListView(generics.ListAPIView):
    serializer_class = CategorySerializer
    permission_classes = [AllowAny]

    def get_queryset(self) -> QuerySet:
        return (
            Category.objects
            .annotate(post_count=Count("posts", filter=__import__("django.db.models", fromlist=["Q"]).Q(
                posts__status=Post.Status.PUBLISHED,
                posts__published_at__lte=timezone.now(),
            )))
            .filter(post_count__gt=0)
            .order_by("title")
        )
