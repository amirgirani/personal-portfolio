from rest_framework import generics
from rest_framework.permissions import AllowAny
from drf_spectacular.utils import extend_schema,OpenApiParameter,OpenApiResponse
from .models import Project

from .serializers import *
@extend_schema(
    tags=["Projects"],
    summary="List all completed projects",
    description="""
Returns a list of all published/completed portfolio projects.

Projects are ordered by their display order.
""",
    responses={
        200: ProjectListSerializer(many=True),
    },
)
class ProjectListView(generics.ListAPIView):
    serializer_class = ProjectListSerializer
    permission_classes = [AllowAny]
    
    def get_queryset(self):
        return(Project.objects.filter(status = Project.Status.COMPLETED).order_by("order"))
@extend_schema(
    tags=["Projects"],
    summary="Retrieve project details",
    description="""
Returns complete information about a single project.

The project is retrieved using its slug.
""",
    parameters=[
        OpenApiParameter(
            name="slug",
            type=str,
            location=OpenApiParameter.PATH,
            description="Project slug",
        ),
    ],
    responses={
        200: ProjectDetailSerializer,
        404: OpenApiResponse(description="Project not found"),
    },
)
   
class ProjectDetailView(generics.RetrieveAPIView):
    serializer_class = ProjectDetailSerializer
    permission_classes = [AllowAny]
    lookup_field = "slug"

    def get_queryset(self):
        return (Project.objects.filter(status=Project.Status.COMPLETED).prefetch_related("technologies"))
    