import React from 'react';
import { Result, Button } from 'antd';
import { useNavigate } from 'react-router-dom';

const NotFound: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FFF8F0] to-[#FFE4C4] flex items-center justify-center">
      <Result
        status="404"
        title="404"
        subTitle="抱歉，您访问的页面不存在"
        extra={
          <Button
            type="primary"
            onClick={() => navigate('/dashboard')}
            className="bg-gradient-to-r from-[#FF6B35] to-[#FF8C5A] border-0"
          >
            返回首页
          </Button>
        }
      />
    </div>
  );
};

export default NotFound;
