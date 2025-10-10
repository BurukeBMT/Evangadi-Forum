import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axiosInstance from '../../API/axios';
import './TagDetail.module.css';

const TagDetail = () => {
  const { tag_name } = useParams();
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchTagQuestions = async () => {
      try {
        const response = await axiosInstance.get(`/question/tag/${tag_name}`);
        setQuestions(response.data);
      } catch (err) {
        setError('Failed to fetch questions for this tag');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchTagQuestions();
  }, [tag_name]);

  if (loading) return <div className="loading">Loading questions...</div>;
  if (error) return <div className="error">{error}</div>;

  // Group questions by question_id to avoid duplicates from joins
  const groupedQuestions = questions.reduce((acc, item) => {
    if (!acc[item.question_id]) {
      acc[item.question_id] = {
        ...item,
        answers: []
      };
    }
    if (item.answer_id) {
      acc[item.question_id].answers.push(item);
    }
    return acc;
  }, {});

  const questionList = Object.values(groupedQuestions);

  return (
    <div className="tag-detail-page">
      <div className="tag-header">
        <h1>{tag_name}</h1>
        <p>{questionList.length} questions</p>
        <Link to="/tags">← Back to Tags</Link>
      </div>
      <div className="questions-list">
        {questionList.map((q) => (
          <div key={q.question_id} className="question-card">
            <div className="question-content">
              <h3>{q.title}</h3>
              <p>{q.question_description}</p>
              <small>Posted by {q.user_name} on {new Date(q.createdAt).toLocaleDateString()}</small>
            </div>
            {q.answers.length > 0 && (
              <div className="answers-section">
                <h4>Answers:</h4>
                {q.answers.map((a) => (
                  <div key={a.answer_id} className="answer">
                    <p>{a.answer}</p>
                    <small>By {a.answer_user_name} on {new Date(a.answer_createdAt).toLocaleDateString()}</small>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default TagDetail;
