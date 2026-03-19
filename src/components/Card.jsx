import React from 'react';
import './Card.css';

export default function Card({ title, value, icon, change, positive }) {
  return (
    <div className="card glass glass-hover">
      <div className="card-header">
        <span className="card-icon">{icon}</span>
        <span className={`card-change ${positive ? 'positive' : 'negative'}`}>
          {change}
        </span>
      </div>
      <div className="card-body">
        <h3 className="card-title">{title}</h3>
        <p className="card-value">{value}</p>
      </div>
    </div>
  );
}
