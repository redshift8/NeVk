package com.nevk.common;

import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.nio.file.Path;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class UploadServiceTest {
    @Test
    void rejectsFilesWhoseContentsDoNotMatchTheirImageType() {
        UploadService service = new UploadService(Path.of("target", "test-uploads").toString());
        MockMultipartFile fakeImage = new MockMultipartFile(
                "image", "picture.png", "image/png", "not a PNG".getBytes(StandardCharsets.UTF_8));

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class, () -> service.save(fakeImage));

        assertEquals(400, exception.getStatusCode().value());
    }
}
