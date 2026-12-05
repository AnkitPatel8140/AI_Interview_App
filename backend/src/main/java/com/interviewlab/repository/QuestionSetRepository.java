package com.interviewlab.repository;

import com.interviewlab.entity.QuestionSet;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface QuestionSetRepository extends JpaRepository<QuestionSet, Long> {
    List<QuestionSet> findAllByUserIdOrderByCreatedAtDesc(Long userId);
}
