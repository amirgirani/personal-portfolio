from rest_framework import generics
from rest_framework.permissions import AllowAny

from .models import Project

from .serializers import *

class ProjectListView(generics.ListAPIView):
    serializer_class = ProjectListSerializer
    permission_classes = [AllowAny]
    
    def get_queryset(self):
        return(Project.objects.filter(status = Project.Status.COMPLETED).order_by("order"))
    
class ProjectDetailView(generics.RetrieveAPIView):
    serializer_class = ProjectDetailSerializer
    permission_classes = [AllowAny]
    lookup_field = "slug"

    def get_queryset(self):
        return (Project.objects.filter(status=Project.Status.COMPLETED).prefetch_related("technologies"))
    