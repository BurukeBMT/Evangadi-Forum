import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../../API/axios';
import './Tags.module.css';

const Tags = () => {
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchTags = async () => {
      try {
        const response = await axiosInstance.get('/question/tags');
        setTags(response.data);
      } catch (err) {
        setError('Failed to fetch tags');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchTags();
  }, []);

  if (loading) return <div className="loading">Loading tags...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="tags-page">
      <h1>Tags</h1>
      <p>Browse questions by topic</p>
      <div className="tags-grid">
        {tags.map((tag) => (
          <div key={tag.tag_id} className="tag-card" onClick={() => navigate(`/tags/${tag.tag_name}`)}>
            <h3>{tag.tag_name}</h3>
            <p>{tag.question_count} questions</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Tags;
