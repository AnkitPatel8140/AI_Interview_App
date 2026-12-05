package com.interviewlab.repository;

import com.interviewlab.entity.InterviewMessage;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface InterviewMessageRepository extends JpaRepository<InterviewMessage, Long> {
    List<InterviewMessage> findAllBySessionIdOrderByIdAsc(Long sessionId);
}
