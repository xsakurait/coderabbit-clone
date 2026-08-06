import React from 'react';

const Loading = () => {
  return (
    <div className="container">
      <div className="card skeleton" style={{ height: '200px', marginBottom: '2rem' }}></div>
      <div className="card skeleton" style={{ height: '300px' }}></div>
    </div>
  );
};

export default Loading;
