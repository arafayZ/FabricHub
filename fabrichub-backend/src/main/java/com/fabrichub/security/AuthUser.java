package com.fabrichub.security;

/** Token se nikla hua logged-in user. */
public record AuthUser(long id, String email, String name, Role role) {
}
