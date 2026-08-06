from rest_framework import serializers

from .models import Technology,Project

class TechnologySerializer(serializers.ModelSerializer):
    
    class Meta:
        model = Technology
        fields = ("id","name","slug","icon",)
class ProjectListSerializer(serializers.ModelSerializer):
    technologies = TechnologySerializer(many = True, read_only = True)
    
    class Meta:
        model = Project
        fields = ("id","title","slug","short_description","thumbnail","technologies","status","is_featured")
    
class ProjectDetailSerializer(serializers.ModelSerializer):
    technologies = TechnologySerializer(many = True, read_only = True)
    class Meta:
        model = Project
        fields = (
            "id",
            "title",
            "slug",
            "short_description",
            "description",
            "thumbnail",
            "proj_url",
            "technologies",
            "status",
            "is_featured",
            "created_at",
        )
        