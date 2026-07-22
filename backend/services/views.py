from django.shortcuts import render
from rest_framework import generics
from rest_framework.permissions import AllowAny
from .serializer import ServiceListSerializer,ServiceDetailSerializer
from .models import Service
class ServiceListView(generics.ListAPIView):
    serializer_class = ServiceListSerializer
    permission_classes = [AllowAny]
    def get_queryset(self):
       return Service.objects.filter(is_active = True)
class ServiceDetailView(generics.RetrieveAPIView):
    serializer_class = ServiceDetailSerializer
    permission_classes = [AllowAny]
    lookup_field = "slug"   
    def get_queryset(self):
        return Service.objects.filter(is_active = True)
    
    
