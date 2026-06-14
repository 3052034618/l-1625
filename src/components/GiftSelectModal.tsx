import React, { useEffect, useState } from 'react';
import {
  Modal,
  Card,
  Row,
  Col,
  Image,
  Button,
  Input,
  Tabs,
  Empty,
  Spin,
  message,
  Alert,
  Tag,
} from 'antd';
import {
  ShoppingOutlined,
  ExclamationCircleOutlined,
  SwapOutlined,
  SendOutlined,
} from '@ant-design/icons';
import { giftApi } from '@/services/giftApi';
import { orderApi } from '@/services/orderApi';
import { formatMoney, getGiftCategoryName } from '@/utils/format';
import type { Gift, BirthdayRecord, OrderCheckResult } from '@/types';

const { TextArea } = Input;
const { TabPane } = Tabs;

interface GiftSelectModalProps {
  birthdayEmployee: BirthdayRecord | null;
  visible: boolean;
  onClose: () => void;
  onSubmit?: () => void;
}

const GiftSelectModal: React.FC<GiftSelectModalProps> = ({
  birthdayEmployee,
  visible,
  onClose,
  onSubmit,
}) => {
  const [loading, setLoading] = useState(false);
  const [gifts, setGifts] = useState<Gift[]>([]);
  const [selectedGift, setSelectedGift] = useState<Gift | null>(null);
  const [remark, setRemark] = useState('');
  const [checkResult, setCheckResult] = useState<OrderCheckResult | null>(null);
  const [alternativeGifts, setAlternativeGifts] = useState<Gift[]>([]);
  const [showAlternatives, setShowAlternatives] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>('all');

  useEffect(() => {
    if (visible && birthdayEmployee) {
      fetchGifts();
      resetState();
    }
  }, [visible, birthdayEmployee]);

  const resetState = () => {
    setSelectedGift(null);
    setRemark('');
    setCheckResult(null);
    setAlternativeGifts([]);
    setShowAlternatives(false);
    setActiveCategory('all');
  };

  const fetchGifts = async () => {
    setLoading(true);
    try {
      const data = await giftApi.getAvailableGifts();
      setGifts(data);
    } catch {
      message.error('获取礼品列表失败');
    } finally {
      setLoading(false);
    }
  };

  const fetchAlternatives = async (giftId: string) => {
    try {
      const data = await giftApi.getAlternatives(giftId, 100);
      setAlternativeGifts(data);
      setShowAlternatives(true);
    } catch {
      message.error('获取替代礼品失败');
    }
  };

  const handleSelectGift = async (gift: Gift) => {
    setSelectedGift(gift);
    setShowAlternatives(false);

    if (!birthdayEmployee) return;

    try {
      const result = await orderApi.check({
        employeeId: birthdayEmployee.employeeId,
        giftId: gift.id,
        quantity: 1,
        remark,
      });
      setCheckResult(result);

      if (!result.stockSufficient) {
        message.warning('该礼品库存不足，为您推荐替代礼品');
        fetchAlternatives(gift.id);
      }
    } catch {
      setCheckResult(null);
    }
  };

  const handleSelectAlternative = (gift: Gift) => {
    handleSelectGift(gift);
  };

  const handleSubmit = async () => {
    if (!selectedGift || !birthdayEmployee) return;

    if (checkResult?.budgetExceeded || !checkResult?.budgetSufficient) {
      Modal.confirm({
        title: '超预算提醒',
        icon: <ExclamationCircleOutlined />,
        content: '该订单超出部门预算，将提交主管审批，是否继续提交？',
        okText: '确认提交',
        cancelText: '取消',
        onOk: async () => {
          await doSubmit();
        },
      });
    } else {
      await doSubmit();
    }
  };

  const doSubmit = async () => {
    if (!selectedGift || !birthdayEmployee) return;

    setSubmitting(true);
    try {
      await orderApi.create({
        employeeId: birthdayEmployee.employeeId,
        giftId: selectedGift.id,
        quantity: 1,
        remark,
      });
      message.success('订单提交成功');
      onClose();
      onSubmit?.();
    } catch {
      message.error('订单提交失败');
    } finally {
      setSubmitting(false);
    }
  };

  const getGiftsByCategory = (category: string): Gift[] => {
    if (category === 'all') return gifts;
    return gifts.filter((g) => g.category === category);
  };

  const getCategories = (): Array<{ key: string; label: string }> => {
    const categories = new Set(gifts.map((g) => g.category));
    const result: Array<{ key: string; label: string }> = [
      { key: 'all', label: '全部' },
    ];
    categories.forEach((cat) => {
      result.push({ key: cat, label: getGiftCategoryName(cat) });
    });
    return result;
  };

  const renderGiftCard = (gift: Gift, isAlternative: boolean = false) => (
    <Col xs={24} sm={12} md={8} lg={6} key={gift.id}>
      <Card
        hoverable
        className={`h-full transition-all ${
          selectedGift?.id === gift.id
            ? 'ring-2 ring-[#FF6B35] border-[#FF6B35]'
            : ''
        }`}
        styles={{ body: { padding: 12 } }}
      >
        <div className="flex flex-col h-full">
          <div className="relative w-full aspect-square mb-3 overflow-hidden rounded-lg bg-gray-100">
            <Image
              src={gift.imageUrl}
              alt={gift.name}
              preview={false}
              className="w-full h-full object-cover"
              fallback="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iI2YwZjBmMCIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTQiIGZpbGw9IiM5OTkiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj7nvJbliqDljJfml6DvvI08L3RleHQ+PC9zdmc+"
            />
            {gift.stock <= 5 && gift.stock > 0 && (
              <Tag color="orange" className="absolute top-2 left-2">
                仅剩{gift.stock}件
              </Tag>
            )}
            {gift.stock === 0 && (
              <Tag color="red" className="absolute top-2 left-2">
                已售罄
              </Tag>
            )}
          </div>
          <h4 className="font-medium text-gray-800 mb-1 line-clamp-1">{gift.name}</h4>
          <p className="text-sm text-gray-500 mb-2 line-clamp-2">{gift.description}</p>
          <div className="mt-auto flex items-center justify-between">
            <span className="text-lg font-bold text-[#FF6B35]">{formatMoney(gift.price)}</span>
            <span className="text-xs text-gray-400">库存: {gift.stock}</span>
          </div>
          <Button
            type={selectedGift?.id === gift.id ? 'primary' : 'default'}
            className={`mt-3 w-full ${
              selectedGift?.id === gift.id
                ? 'bg-gradient-to-r from-[#FF6B35] to-[#FF8C5A] border-0'
                : ''
            }`}
            icon={isAlternative ? <SwapOutlined /> : <ShoppingOutlined />}
            disabled={gift.stock === 0}
            onClick={() =>
              isAlternative ? handleSelectAlternative(gift) : handleSelectGift(gift)
            }
          >
            {selectedGift?.id === gift.id ? '已选择' : isAlternative ? '换选此礼品' : '选择'}
          </Button>
        </div>
      </Card>
    </Col>
  );

  return (
    <Modal
      title={
        <div className="flex items-center gap-2">
          <GiftOutlined />
          <span>
            选择礼品 - {birthdayEmployee?.employeeName}
            {birthdayEmployee?.department && (
              <span className="text-sm font-normal text-gray-500 ml-2">
                ({birthdayEmployee.department})
              </span>
            )}
          </span>
        </div>
      }
      open={visible}
      onCancel={onClose}
      width={900}
      destroyOnClose
      footer={[
        <Button key="cancel" onClick={onClose}>
          取消
        </Button>,
        <Button
          key="submit"
          type="primary"
          icon={<SendOutlined />}
          className="bg-gradient-to-r from-[#FF6B35] to-[#FF8C5A] border-0"
          disabled={!selectedGift || !checkResult?.canCreate}
          loading={submitting}
          onClick={handleSubmit}
        >
          提交订单
        </Button>,
      ]}
    >
      <Spin spinning={loading}>
        {checkResult?.reason && (
          <Alert
            message={checkResult.reason}
            type="error"
            showIcon
            className="mb-4"
          />
        )}

        {checkResult?.budgetExceeded && selectedGift && (
          <Alert
            message="预算提醒"
            description={`该礼品价格 ${formatMoney(
              selectedGift.price,
            )}，超出部门人均预算，订单将提交主管审批。`}
            type="warning"
            showIcon
            className="mb-4"
          />
        )}

        {showAlternatives && alternativeGifts.length > 0 && (
          <Alert
            message="库存不足，为您推荐以下替代礼品"
            type="warning"
            showIcon
            className="mb-4"
          />
        )}

        {showAlternatives && alternativeGifts.length > 0 && (
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-3">
              <SwapOutlined className="text-orange-500" />
              <span className="font-medium">替代礼品推荐</span>
            </div>
            <Row gutter={[16, 16]}>{alternativeGifts.map((g) => renderGiftCard(g, true))}</Row>
          </div>
        )}

        {selectedGift && (
          <div className="mb-6 p-4 bg-orange-50 rounded-lg border border-orange-100">
            <div className="text-sm text-gray-600 mb-2">已选择礼品：</div>
            <div className="flex items-center gap-4">
              <Image
                src={selectedGift.imageUrl}
                alt={selectedGift.name}
                width={80}
                height={80}
                className="rounded-lg object-cover"
                preview={false}
              />
              <div className="flex-1">
                <div className="font-medium text-gray-800">{selectedGift.name}</div>
                <div className="text-[#FF6B35] text-lg font-bold">
                  {formatMoney(selectedGift.price)}
                </div>
                <div className="text-xs text-gray-500">
                  分类：{getGiftCategoryName(selectedGift.category)}
                </div>
              </div>
            </div>
            <div className="mt-4">
              <label className="block text-sm text-gray-600 mb-2">
                留言祝福（可选，最多200字）
              </label>
              <TextArea
                value={remark}
                onChange={(e) => setRemark(e.target.value.slice(0, 200))}
                placeholder="写下你对TA的生日祝福..."
                rows={3}
                maxLength={200}
                showCount
              />
            </div>
          </div>
        )}

        <Tabs activeKey={activeCategory} onChange={setActiveCategory} className="gift-tabs">
          {getCategories().map((cat) => (
            <TabPane tab={cat.label} key={cat.key}>
              {getGiftsByCategory(cat.key).length > 0 ? (
                <Row gutter={[16, 16]}>
                  {getGiftsByCategory(cat.key).map((gift) => renderGiftCard(gift))}
                </Row>
              ) : (
                <Empty description="暂无礼品" className="py-12" />
              )}
            </TabPane>
          ))}
        </Tabs>
      </Spin>
    </Modal>
  );
};

const GiftOutlined: React.FC = () => <ShoppingOutlined className="text-[#FF6B35]" />;

export default GiftSelectModal;
