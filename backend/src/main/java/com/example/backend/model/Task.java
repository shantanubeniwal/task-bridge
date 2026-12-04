package com.example.backend.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "tasks")
public class Task {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false)
    private Boolean completed = false;

    public Task() {
    }

    public Task(String title) {
        this.title = title;
        this.completed = false;
    }

    public Task(String title, Boolean completed) {
        this.title = title;
        this.completed = completed != null ? completed : false;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public Boolean getCompleted() {
        return completed;
    }

    public boolean isCompleted() {
        return Boolean.TRUE.equals(completed);
    }

    public void setCompleted(Boolean completed) {
        this.completed = completed != null ? completed : false;
    }
}