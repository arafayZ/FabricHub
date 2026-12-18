package com.fabrichub.common;

import org.springframework.http.HttpStatus;

/** Kisi bhi controller se throw karein: user ko {"error": "message"} milta hai. */
public class ApiException extends RuntimeException {
    private final HttpStatus status;

    public ApiException(HttpStatus status, String message) {
        super(message);
        this.status = status;
    }

    public HttpStatus getStatus() {
        return status;
    }
}
