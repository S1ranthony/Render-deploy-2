import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { LiveStream } from '../LiveStream/LiveStream';

const JoinStream = () => {
  const { streamId } = useParams();
  const navigate = useNavigate();
  
  return (
    <div>
      <LiveStream initialStreamId={streamId} />
    </div>
  );
};

export default JoinStream;