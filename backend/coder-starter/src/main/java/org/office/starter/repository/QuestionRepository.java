package org.office.starter.repository;

import org.office.starter.entity.Question;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 题目数据访问接口
 */
public interface QuestionRepository extends JpaRepository<Question, Long>, JpaSpecificationExecutor<Question> {
    
    /**
     * 根据题库ID查询所有题目（未删除）
     */
    @Query("SELECT q FROM Question q WHERE q.bankId = :bankId AND q.deletedAt IS NULL")
    List<Question> findByBankId(@Param("bankId") Long bankId);
    
    /**
     * 根据题库ID和题型查询题目（未删除）
     */
    @Query("SELECT q FROM Question q WHERE q.bankId = :bankId AND q.type = :type AND q.deletedAt IS NULL")
    List<Question> findByBankIdAndType(@Param("bankId") Long bankId, @Param("type") Integer type);
    
    /**
     * 根据题库ID和难度查询题目（未删除）
     */
    @Query("SELECT q FROM Question q WHERE q.bankId = :bankId AND q.difficulty = :difficulty AND q.deletedAt IS NULL")
    List<Question> findByBankIdAndDifficulty(@Param("bankId") Long bankId, @Param("difficulty") Integer difficulty);
    
    /**
     * 根据题库ID、题型和难度查询题目（未删除）
     */
    @Query("SELECT q FROM Question q WHERE q.bankId = :bankId AND q.type = :type AND q.difficulty = :difficulty AND q.deletedAt IS NULL")
    List<Question> findByBankIdAndTypeAndDifficulty(@Param("bankId") Long bankId, @Param("type") Integer type, @Param("difficulty") Integer difficulty);
    
    /**
     * 根据题库ID和题干模糊查询题目（未删除）
     */
    @Query("SELECT q FROM Question q WHERE q.bankId = :bankId AND q.stem LIKE %:stem% AND q.deletedAt IS NULL")
    List<Question> findByBankIdAndStemContaining(@Param("bankId") Long bankId, @Param("stem") String stem);
    
    /**
     * 根据题库ID软删除所有题目
     */
    @Modifying
    @Query("UPDATE Question q SET q.deletedAt = :deletedAt WHERE q.bankId = :bankId AND q.deletedAt IS NULL")
    void softDeleteByBankId(@Param("bankId") Long bankId, @Param("deletedAt") LocalDateTime deletedAt);
    
    /**
     * 根据题库ID查询所有题目（包括已删除）
     */
    @Query("SELECT q FROM Question q WHERE q.bankId = :bankId")
    List<Question> findAllByBankId(@Param("bankId") Long bankId);
}

