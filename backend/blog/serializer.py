from rest_framework import serializers
from .models import Post,Category
class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ("id","title","slug",)
class PostlistSerializer(serializers.ModelSerializer):
    category = CategorySerializer(read_only=True)
    class Meta:
        model = Post
        fields = ("id","title","slug","excerpt","thumbnail","category","published_at",)
        
class PostDetailSerializer(serializers.ModelSerializer):
    category = CategorySerializer(read_only=True)

    class Meta:
        model = Post
        fields = ("id","title","slug","excerpt","content","thumbnail","category","published_at","created_at","updated_at",)
        