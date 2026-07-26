from django.shortcuts import render
from rest_framework import generics
from rest_framework.permissions import AllowAny
from drf_spectacular.utils import extend_schema,OpenApiParameter,OpenApiResponse
from .serializer import ServiceListSerializer,ServiceDetailSerializer
from .models import Service
@extend_schema(
    tags=["Services"],
    summary="List all active services",
    description="""
        Returns a list of all active services offered by the portfolio owner.
        Only active services are included in the response.
""",
    responses={
        200: ServiceListSerializer(many=True),
    },
)
class ServiceListView(generics.ListAPIView):
    serializer_class = ServiceListSerializer
    permission_classes = [AllowAny]
    def get_queryset(self):
       return Service.objects.filter(is_active = True)
@extend_schema(
    tags=["Services"],
    summary="Retrieve service details",
    description="""
Returns complete information about a single service.

The service is retrieved using its slug.
""",
    parameters=[
        OpenApiParameter(
            name="slug",
            type=str,
            location=OpenApiParameter.PATH,
            description="Service slug",
        ),
    ],
    responses={
        200: ServiceDetailSerializer,
        404: OpenApiResponse(description="Service not found"),
    },
)
class ServiceDetailView(generics.RetrieveAPIView):
    serializer_class = ServiceDetailSerializer
    permission_classes = [AllowAny]
    lookup_field = "slug"   
    def get_queryset(self):
        return Service.objects.filter(is_active = True)
    
    
