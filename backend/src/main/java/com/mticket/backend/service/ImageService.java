package com.mticket.backend.service;

import io.awspring.cloud.s3.S3Template;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.UUID;

@Service
public class ImageService {

    private final S3Template s3Template;

    @Value("${spring.cloud.aws.s3.bucket:mticket-images}")
    private String bucketName;

    public ImageService(S3Template s3Template) {
        this.s3Template = s3Template;
    }

    public String uploadImage(MultipartFile file) throws IOException {
        String key = UUID.randomUUID().toString() + "-" + file.getOriginalFilename();
        s3Template.upload(bucketName, key, file.getInputStream());
        // Return the regional S3 URL
        return String.format("https://%s.s3.eu-north-1.amazonaws.com/%s", bucketName, key);
    }
}
