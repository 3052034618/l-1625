import React from 'react';
import { Breadcrumb, Button, Space, Typography } from 'antd';
import { LeftOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '@/store/appStore';

const { Title } = Typography;

interface PageHeaderProps {
  title?: string;
  subTitle?: string;
  showBack?: boolean;
  extra?: React.ReactNode;
  breadcrumbs?: { label: string; path?: string }[];
}

const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  subTitle,
  showBack = false,
  extra,
  breadcrumbs,
}) => {
  const navigate = useNavigate();
  const { currentPageTitle, breadcrumbs: storeBreadcrumbs } = useAppStore();

  const displayTitle = title || currentPageTitle;
  const displayBreadcrumbs = breadcrumbs || storeBreadcrumbs;

  const handleBack = () => {
    navigate(-1);
  };

  return (
    <div className="mb-6">
      {displayBreadcrumbs && displayBreadcrumbs.length > 0 && (
        <Breadcrumb
          className="mb-3"
          items={displayBreadcrumbs.map((item) => ({
            title: item.path ? (
              <span
                className="cursor-pointer hover:text-primary"
                onClick={() => item.path && navigate(item.path)}
              >
                {item.label}
              </span>
            ) : (
              item.label
            ),
          }))}
        />
      )}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          {showBack && (
            <Button
              icon={<LeftOutlined />}
              onClick={handleBack}
              className="flex items-center justify-center"
            />
          )}
          <div>
            <Title level={4} className="!m-0 !text-gray-800">
              {displayTitle}
            </Title>
            {subTitle && <div className="text-gray-500 text-sm mt-1">{subTitle}</div>}
          </div>
        </div>
        {extra && <Space>{extra}</Space>}
      </div>
    </div>
  );
};

export default PageHeader;
