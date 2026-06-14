import React, { useState, useEffect, useCallback } from 'react';
import {
  Card,
  Row,
  Col,
  Statistic,
  Button,
  Space,
  Select,
  DatePicker,
  message,
  Spin,
} from 'antd';
import {
  DownloadOutlined,
  UserOutlined,
  GiftOutlined,
  ShoppingCartOutlined,
  WalletOutlined,
} from '@ant-design/icons';
import ReactECharts from 'echarts-for-react';
import PageHeader from '@/components/Layout/PageHeader';
import { formatMoney } from '@/utils/format';
import {
  reportApi,
  DashboardData,
  OrderSummaryData,
  DepartmentOrderData,
  BudgetOverviewData,
  GiftUsageData,
} from '@/services/reportApi';
import dayjs, { Dayjs } from 'dayjs';

const { RangePicker } = DatePicker;
const { Option } = Select;

const ReportPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [orderSummary, setOrderSummary] = useState<OrderSummaryData | null>(null);
  const [departmentOrders, setDepartmentOrders] = useState<DepartmentOrderData[]>([]);
  const [budgetOverview, setBudgetOverview] = useState<BudgetOverviewData | null>(null);
  const [giftUsage, setGiftUsage] = useState<GiftUsageData[]>([]);

  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
  const [selectedDepartment, setSelectedDepartment] = useState<string | undefined>();
  const [dateRange, setDateRange] = useState<[Dayjs | null, Dayjs | null] | null>(null);

  const fetchAllData = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = { year: selectedYear };
      if (selectedDepartment) {
        params.departmentId = selectedDepartment;
      }

      const [dashboard, summary, deptOrders, budget, gifts] = await Promise.all([
        reportApi.getDashboard(),
        reportApi.getOrderSummary(params),
        reportApi.getOrderByDepartment({ year: selectedYear }),
        reportApi.getBudgetOverview({ year: selectedYear }),
        reportApi.getGiftUsage({ year: selectedYear }),
      ]);

      setDashboardData(dashboard);
      setOrderSummary(summary);
      setDepartmentOrders(deptOrders);
      setBudgetOverview(budget);
      setGiftUsage(gifts);
    } catch (error) {
      console.error('获取报表数据失败:', error);
      message.error('获取报表数据失败');
    } finally {
      setLoading(false);
    }
  }, [selectedYear, selectedDepartment]);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  const handleSearch = () => {
    fetchAllData();
  };

  const handleReset = () => {
    setSelectedYear(new Date().getFullYear());
    setSelectedDepartment(undefined);
    setDateRange(null);
  };

  const handleExportExcel = async () => {
    try {
      message.loading({ content: '正在导出Excel...', key: 'export-excel' });
      const params: any = {};
      if (selectedDepartment) {
        params.department = selectedDepartment;
      }
      if (dateRange?.[0]) {
        params.startDate = dateRange[0].format('YYYY-MM-DD');
      }
      if (dateRange?.[1]) {
        params.endDate = dateRange[1].format('YYYY-MM-DD');
      }
      await reportApi.exportGiftDetails(params);
      message.success({ content: 'Excel导出成功', key: 'export-excel' });
    } catch (error) {
      message.error({ content: 'Excel导出失败', key: 'export-excel' });
      console.error('导出Excel失败:', error);
    }
  };

  const handleExportPdf = () => {
    message.info('PDF导出功能开发中...');
  };

  const getMonthlyChartOption = () => {
    const months: string[] = [];
    const orderCounts: number[] = [];
    const orderAmounts: number[] = [];

    if (orderSummary?.monthlyStats) {
      for (let i = 1; i <= 12; i++) {
        const monthKey = `${selectedYear}-${String(i).padStart(2, '0')}`;
        months.push(`${i}月`);
        const stat = orderSummary.monthlyStats[monthKey];
        orderCounts.push(stat?.count || 0);
        orderAmounts.push(stat?.amount || 0);
      }
    }

    return {
      tooltip: {
        trigger: 'axis',
      },
      legend: {
        data: ['订单数量', '订单金额'],
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: months,
      },
      yAxis: [
        {
          type: 'value',
          name: '订单数量',
          position: 'left',
        },
        {
          type: 'value',
          name: '订单金额',
          position: 'right',
          axisLabel: {
            formatter: '¥{value}',
          },
        },
      ],
      series: [
        {
          name: '订单数量',
          type: 'line',
          smooth: true,
          itemStyle: { color: '#FF6B35' },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(255, 107, 53, 0.3)' },
                { offset: 1, color: 'rgba(255, 107, 53, 0.05)' },
              ],
            },
          },
          data: orderCounts,
        },
        {
          name: '订单金额',
          type: 'line',
          smooth: true,
          yAxisIndex: 1,
          itemStyle: { color: '#4ECDC4' },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(78, 205, 196, 0.3)' },
                { offset: 1, color: 'rgba(78, 205, 196, 0.05)' },
              ],
            },
          },
          data: orderAmounts,
        },
      ],
    };
  };

  const getDepartmentPieOption = () => {
    const data = departmentOrders.map((item) => ({
      name: item.departmentName,
      value: item.orderCount,
    }));

    return {
      tooltip: {
        trigger: 'item',
        formatter: '{a} <br/>{b}: {c} ({d}%)',
      },
      legend: {
        orient: 'vertical',
        left: 'left',
      },
      series: [
        {
          name: '部门订单',
          type: 'pie',
          radius: ['40%', '70%'],
          avoidLabelOverlap: false,
          itemStyle: {
            borderRadius: 10,
            borderColor: '#fff',
            borderWidth: 2,
          },
          label: {
            show: false,
            position: 'center',
          },
          emphasis: {
            label: {
              show: true,
              fontSize: 16,
              fontWeight: 'bold',
            },
          },
          labelLine: {
            show: false,
          },
          data: data,
        },
      ],
      color: ['#FF6B35', '#4ECDC4', '#FFD700', '#FF6B6B', '#95E1D3', '#A8E6CF'],
    };
  };

  const getBudgetBarOption = () => {
    const departments: string[] = [];
    const usageRates: number[] = [];

    if (budgetOverview?.departmentBudgets) {
      budgetOverview.departmentBudgets.forEach((item) => {
        departments.push(item.departmentName);
        usageRates.push(parseFloat(item.usageRate));
      });
    }

    return {
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow',
        },
        formatter: (params: any) => {
          const data = params[0];
          return `${data.name}<br/>预算使用率: ${data.value}%`;
        },
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: departments,
        axisLabel: {
          interval: 0,
          rotate: 30,
        },
      },
      yAxis: {
        type: 'value',
        name: '使用率 (%)',
        max: 100,
        axisLabel: {
          formatter: '{value}%',
        },
      },
      series: [
        {
          name: '预算使用率',
          type: 'bar',
          barWidth: '50%',
          itemStyle: {
            color: (params: any) => {
              const value = params.value;
              if (value >= 90) return '#FF6B6B';
              if (value >= 80) return '#FFD700';
              return '#4ECDC4';
            },
            borderRadius: [4, 4, 0, 0],
          },
          data: usageRates,
          markLine: {
            silent: true,
            data: [
              {
                yAxis: 80,
                lineStyle: {
                  color: '#FFD700',
                  type: 'dashed',
                },
              },
              {
                yAxis: 90,
                lineStyle: {
                  color: '#FF6B6B',
                  type: 'dashed',
                },
              },
            ],
          },
        },
      ],
    };
  };

  const getGiftCategoryOption = () => {
    const categoryMap = new Map<string, number>();
    giftUsage.forEach((item) => {
      const current = categoryMap.get(item.category) || 0;
      categoryMap.set(item.category, current + item.totalQuantity);
    });

    const categoryNameMap: Record<string, string> = {
      digital: '数码产品',
      home: '家居用品',
      food: '食品饮料',
      experience: '体验礼品',
    };

    const data = Array.from(categoryMap.entries()).map(([key, value]) => ({
      name: categoryNameMap[key] || key,
      value,
    }));

    return {
      tooltip: {
        trigger: 'item',
        formatter: '{a} <br/>{b}: {c} ({d}%)',
      },
      legend: {
        orient: 'vertical',
        left: 'left',
      },
      series: [
        {
          name: '礼品分类',
          type: 'pie',
          radius: ['30%', '60%'],
          center: ['55%', '50%'],
          avoidLabelOverlap: false,
          itemStyle: {
            borderRadius: 10,
            borderColor: '#fff',
            borderWidth: 2,
          },
          label: {
            show: true,
            formatter: '{b}: {d}%',
          },
          data: data,
        },
      ],
      color: ['#FF6B35', '#4ECDC4', '#FFD700', '#FF6B6B', '#95E1D3'],
    };
  };

  return (
    <div>
      <PageHeader
        title="数据报表"
        subTitle="查看各项业务统计数据"
        extra={
          <Space>
            <Button icon={<DownloadOutlined />} onClick={handleExportExcel}>
              导出Excel
            </Button>
            <Button icon={<DownloadOutlined />} onClick={handleExportPdf}>
              导出PDF
            </Button>
          </Space>
        }
      />

      <Card className="shadow-soft border-0 rounded-xl mb-6">
        <div className="flex flex-wrap gap-4 items-center">
          <Select
            placeholder="选择年份"
            style={{ width: 140 }}
            value={selectedYear}
            onChange={(value) => setSelectedYear(value)}
          >
            <Option value={2026}>2026年</Option>
            <Option value={2025}>2025年</Option>
            <Option value={2024}>2024年</Option>
            <Option value={2023}>2023年</Option>
          </Select>
          <RangePicker
            style={{ width: 280 }}
            value={dateRange}
            onChange={(dates) => setDateRange(dates)}
            placeholder={['开始日期', '结束日期']}
          />
          <Select
            placeholder="选择部门"
            style={{ width: 140 }}
            value={selectedDepartment}
            onChange={(value) => setSelectedDepartment(value)}
            allowClear
          >
            <Option value="all">全部部门</Option>
            <Option value="dept_001">技术部</Option>
            <Option value="dept_002">市场部</Option>
            <Option value="dept_003">人事部</Option>
            <Option value="dept_004">财务部</Option>
            <Option value="dept_005">运营部</Option>
          </Select>
          <Button type="primary" className="bg-[#FF6B35] border-0" onClick={handleSearch}>
            查询
          </Button>
          <Button onClick={handleReset}>重置</Button>
        </div>
      </Card>

      <Spin spinning={loading}>
        <Row gutter={[16, 16]} className="mb-6">
          <Col xs={24} sm={12} lg={6}>
            <Card className="shadow-soft border-0 rounded-xl">
              <Statistic
                title={<span className="text-gray-500">员工总数</span>}
                value={dashboardData?.stats?.activeEmployees || 0}
                prefix={<UserOutlined className="text-[#FF6B35]" />}
                valueStyle={{ color: '#FF6B35' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card className="shadow-soft border-0 rounded-xl">
              <Statistic
                title={<span className="text-gray-500">礼品总数</span>}
                value={dashboardData?.stats?.totalGifts || 0}
                prefix={<GiftOutlined className="text-[#FFD700]" />}
                valueStyle={{ color: '#FFD700' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card className="shadow-soft border-0 rounded-xl">
              <Statistic
                title={<span className="text-gray-500">订单总数</span>}
                value={dashboardData?.stats?.totalOrders || 0}
                prefix={<ShoppingCartOutlined className="text-[#4ECDC4]" />}
                valueStyle={{ color: '#4ECDC4' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card className="shadow-soft border-0 rounded-xl">
              <Statistic
                title={<span className="text-gray-500">总支出</span>}
                value={dashboardData?.stats?.totalOrderAmount || 0}
                precision={2}
                prefix={<WalletOutlined className="text-[#FF6B6B]" />}
                valueStyle={{ color: '#FF6B6B' }}
                formatter={(value) => formatMoney(Number(value))}
              />
            </Card>
          </Col>
        </Row>

        <Row gutter={[16, 16]}>
          <Col xs={24} lg={12}>
            <Card
              title={<span className="font-semibold text-gray-800">月度订单统计</span>}
              className="shadow-soft border-0 rounded-xl h-full"
            >
              <ReactECharts
                option={getMonthlyChartOption()}
                style={{ height: 320 }}
                notMerge
                lazyUpdate
              />
            </Card>
          </Col>
          <Col xs={24} lg={12}>
            <Card
              title={<span className="font-semibold text-gray-800">部门订单分布</span>}
              className="shadow-soft border-0 rounded-xl h-full"
            >
              <ReactECharts
                option={getDepartmentPieOption()}
                style={{ height: 320 }}
                notMerge
                lazyUpdate
              />
            </Card>
          </Col>
          <Col xs={24} lg={12}>
            <Card
              title={<span className="font-semibold text-gray-800">预算使用情况</span>}
              className="shadow-soft border-0 rounded-xl h-full"
            >
              <ReactECharts
                option={getBudgetBarOption()}
                style={{ height: 320 }}
                notMerge
                lazyUpdate
              />
            </Card>
          </Col>
          <Col xs={24} lg={12}>
            <Card
              title={<span className="font-semibold text-gray-800">礼品分类统计</span>}
              className="shadow-soft border-0 rounded-xl h-full"
            >
              <ReactECharts
                option={getGiftCategoryOption()}
                style={{ height: 320 }}
                notMerge
                lazyUpdate
              />
            </Card>
          </Col>
        </Row>
      </Spin>
    </div>
  );
};

export default ReportPage;
