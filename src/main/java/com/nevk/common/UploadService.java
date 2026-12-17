package com.nevk.common;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Arrays;
import java.util.Map;
import java.util.UUID;

@Service
public class UploadService {
    private static final long MAX_BYTES = 5 * 1024 * 1024;
    private static final Map<String, String> EXTENSIONS = Map.of(
            "image/jpeg", ".jpg",
            "image/png", ".png",
            "image/webp", ".webp");
    private final Path uploadDirectory;

    public UploadService(@Value("${nevk.uploads-dir}") String uploadsDirectory) {
        this.uploadDirectory = Path.of(uploadsDirectory).toAbsolutePath().normalize();
    }

    public String save(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Выберите изображение для загрузки");
        }
        if (file.getSize() > MAX_BYTES) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Размер изображения не должен превышать 5 МБ");
        }
        String extension = EXTENSIONS.get(file.getContentType());
        if (extension == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Поддерживаются только изображения JPG, PNG и WebP");
        }
        try (InputStream input = file.getInputStream()) {
            byte[] signature = input.readNBytes(12);
            if (!matchesImageSignature(file.getContentType(), signature)) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Загруженный файл не является корректным изображением");
            }
        } catch (IOException exception) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Не удалось прочитать изображение", exception);
        }
        String filename = UUID.randomUUID() + extension;
        try {
            Files.createDirectories(uploadDirectory);
            file.transferTo(uploadDirectory.resolve(filename));
        } catch (IOException exception) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Не удалось сохранить изображение", exception);
        }
        return "/uploads/" + filename;
    }

    private boolean matchesImageSignature(String contentType, byte[] signature) {
        return switch (contentType) {
            case "image/jpeg" -> signature.length >= 3
                    && signature[0] == (byte) 0xff && signature[1] == (byte) 0xd8 && signature[2] == (byte) 0xff;
            case "image/png" -> signature.length >= 8
                    && Arrays.equals(Arrays.copyOf(signature, 8),
                    new byte[]{(byte) 0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a});
            case "image/webp" -> signature.length >= 12
                    && new String(signature, 0, 4, java.nio.charset.StandardCharsets.US_ASCII).equals("RIFF")
                    && new String(signature, 8, 4, java.nio.charset.StandardCharsets.US_ASCII).equals("WEBP");
            default -> false;
        };
    }

    public void delete(String publicPath) {
        if (publicPath == null || !publicPath.startsWith("/uploads/")) {
            return;
        }
        String filename = publicPath.substring("/uploads/".length());
        if (filename.contains("/") || filename.contains("\\")) {
            return;
        }
        try {
            Files.deleteIfExists(uploadDirectory.resolve(filename).normalize());
        } catch (IOException exception) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Не удалось удалить изображение", exception);
        }
    }
}
