from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password

from rest_framework import serializers

from .models import User
        
class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True,min_length=8,validators=[validate_password])
    password_confirm = serializers.CharField(write_only=True)
    
    class Meta:
        model = User
        fields = ("email","phone","first_name","last_name","password","password_confirm")
    def  validate(self,attrs):
        if attrs['password'] != attrs.pop("password confirm"):
            raise serializers.ValidationError(
                {
                    "password_confirm":"passwords do not match",
                }
            )
        return attrs
    def craete(self,validated_data):
        return User.objects.create_user(**validated_data)
class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        
        user = authenticate(
            email=attrs["email"],
            password=attrs["password"],
        )

        if not user:
            raise serializers.ValidationError(
                "Invalid email or password."
            )

        attrs["user"] = user
        return attrs
class ProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = (
            "id",
            "email",
            "phone",
            "first_name",
            "last_name",
            "avatar",
            "bio",
            "role",
        )

        read_only_fields = (
            "id",
            "email",
            "role",
        )