import { useState, useEffect } from 'react';
import { notifications } from '@mantine/notifications';
import { ExchangeRateToolbar } from './components/ExchangeRateToolbar';
import { ExchangeRateTable } from './components/ExchangeRateTable';
import { ExchangeRateForm } from './components/ExchangeRateForm';
import { DeleteConfirmModal } from '../../components/DeleteConfirmModal';
import {
  getCurrencyRatesList,
  saveCurrencyRate,
  deleteCurrencyRate,
  type CurrencyRate as ApiCurrencyRate,
  type SaveCurrencyRateParams,
} from '../../api/currencyRates';

// 类型定义（前端显示用）
export interface ExchangeRate {
  id: string;
  currencyName: string;
  currencyCode: string;
  rate: number;
  status: 'enabled' | 'disabled';
  createdAt: string;
  updatedAt: string;
}

type ModalType = 'form' | 'delete' | null;

/**
 * 格式化时间：将ISO 8601格式转换为正常显示格式
 * 例如：2025-12-22T17:20:29 -> 2025-12-22 17:20:29
 */
const formatDateTime = (dateTimeStr?: string): string => {
  if (!dateTimeStr) return '';
  try {
    // 处理ISO 8601格式：2025-12-22T17:20:29 或 2025-12-22T17:20:29.000
    const date = new Date(dateTimeStr);
    if (isNaN(date.getTime())) {
      return dateTimeStr; // 如果无法解析，返回原值
    }
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  } catch (error) {
    return dateTimeStr; // 解析失败，返回原值
  }
};

/**
 * 将API返回的数据转换为前端显示格式
 */
const convertApiToDisplay = (apiData: ApiCurrencyRate): ExchangeRate => {
  return {
    id: String(apiData.id),
    currencyName: apiData.currency || '',
    currencyCode: apiData.currencyCode || '',
    rate: apiData.rate,
    status: apiData.status === 1 ? 'enabled' : 'disabled',
    createdAt: formatDateTime(apiData.createdAt || undefined),
    updatedAt: formatDateTime(apiData.updatedAt || undefined),
  };
};

/**
 * 将前端显示格式转换为API请求格式
 */
const convertDisplayToApi = (displayData: {
  currencyName: string;
  currencyCode: string;
  rate: string;
  status: 'enabled' | 'disabled';
}): SaveCurrencyRateParams => {
  return {
    currency: displayData.currencyName,
    currencyCode: displayData.currencyCode,
    rate: parseFloat(displayData.rate),
    status: displayData.status === 'enabled' ? 1 : 0,
  };
};

export default function ExchangeRatePage() {
  const [data, setData] = useState<ExchangeRate[]>([]);
  const [searchCode, setSearchCode] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'enabled' | 'disabled'>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [modalType, setModalType] = useState<ModalType>(null);
  const [selectedItem, setSelectedItem] = useState<ExchangeRate | null>(null);
  const [formData, setFormData] = useState({
    currencyName: '',
    currencyCode: '',
    rate: '',
    status: 'enabled' as 'enabled' | 'disabled',
  });
  const [formErrors, setFormErrors] = useState({
    currencyName: '',
    currencyCode: '',
    rate: '',
  });

  // 加载汇率列表
  const loadCurrencyRates = async () => {
    try {
      const params: {
        status?: number;
        currencyCode?: string;
        page?: number;
        pageSize?: number;
      } = {
        page: currentPage,
        pageSize: pageSize,
      };

      // 状态筛选
      if (statusFilter === 'enabled') {
        params.status = 1;
      } else if (statusFilter === 'disabled') {
        params.status = 0;
      }

      // 币种代码搜索
      if (searchCode.trim()) {
        params.currencyCode = searchCode.trim();
      }

      const response = await getCurrencyRatesList(params);
      if (response.code === 200 && response.data) {
        // 检查后端返回的是分页响应对象还是数组
        let convertedData: ExchangeRate[];
        let totalCount: number;
        
        const responseData = response.data as any;
        
        if (Array.isArray(responseData)) {
          // 如果返回的是数组，直接使用
          convertedData = responseData.map(convertApiToDisplay);
          // 注意：如果后端只返回当前页数据，这里无法获取真实总数
          // 需要后端返回总数才能正确显示分页
          totalCount = convertedData.length;
        } else if (responseData.list && Array.isArray(responseData.list)) {
          // 如果返回的是分页响应对象 { list: [], total: number }
          convertedData = responseData.list.map(convertApiToDisplay);
          totalCount = responseData.total || convertedData.length;
        } else {
          convertedData = [];
          totalCount = 0;
        }
        
        setData(convertedData);
        setTotal(totalCount);
      } else {
        notifications.show({
          title: '加载失败',
          message: response.message || '获取汇率列表失败',
          color: 'red',
          withCloseButton: true,
          autoClose: 3000,
        });
      }
    } catch (error: any) {
      console.error('加载汇率列表失败:', error);
      notifications.show({
        title: '加载失败',
        message: error?.message || '获取汇率列表失败',
        color: 'red',
        withCloseButton: true,
        autoClose: 3000,
      });
    }
  };

  // 搜索防抖处理和分页变化时重新加载
  useEffect(() => {
    const timer = setTimeout(() => {
      loadCurrencyRates();
    }, 500); // 500ms防抖

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, searchCode, currentPage, pageSize]);

  // 计算总页数（如果后端返回总数，使用总数；否则使用当前数据长度）
  const totalPages = Math.ceil(total / pageSize) || 1;

  // 表单验证
  const validateForm = () => {
    const errors = {
      currencyName: '',
      currencyCode: '',
      rate: '',
    };

    if (!formData.currencyName.trim()) {
      errors.currencyName = '币种名称不能为空';
    } else if (formData.currencyName.length > 50) {
      errors.currencyName = '币种名称不能超过50个字符';
    }

    if (!formData.currencyCode.trim()) {
      errors.currencyCode = '币种代码不能为空';
    } else if (!/^[A-Z]{3}$/.test(formData.currencyCode)) {
      errors.currencyCode = '币种代码必须为3位大写字母';
    }

    if (!formData.rate) {
      errors.rate = '汇率不能为空';
    } else if (isNaN(Number(formData.rate)) || Number(formData.rate) <= 0) {
      errors.rate = '汇率必须大于0';
    }

    setFormErrors(errors);
    return !errors.currencyName && !errors.currencyCode && !errors.rate;
  };

  // 打开新增表单
  const handleAdd = () => {
    setFormData({
      currencyName: '',
      currencyCode: '',
      rate: '',
      status: 'enabled',
    });
    setFormErrors({ currencyName: '', currencyCode: '', rate: '' });
    setSelectedItem(null);
    setModalType('form');
  };

  // 打开编辑表单
  const handleEdit = (item: ExchangeRate) => {
    setFormData({
      currencyName: item.currencyName,
      currencyCode: item.currencyCode,
      rate: item.rate.toString(),
      status: item.status,
    });
    setFormErrors({ currencyName: '', currencyCode: '', rate: '' });
    setSelectedItem(item);
    setModalType('form');
  };

  // 打开删除确认
  const handleDeleteConfirm = (item: ExchangeRate) => {
    setSelectedItem(item);
    setModalType('delete');
  };

  // 执行删除（软删除）
  const handleDelete = async () => {
    if (selectedItem) {
      try {
        const id = Number(selectedItem.id);
        const response = await deleteCurrencyRate(id);
        if (response.code === 200) {
          setModalType(null);
          setSelectedItem(null);
          // 刷新列表
          await loadCurrencyRates();
          notifications.show({
            title: '删除成功',
            message: `已成功将 ${selectedItem.currencyName} (${selectedItem.currencyCode}) 设置为禁用状态`,
            color: 'green',
            withCloseButton: true,
            autoClose: 3000,
          });
        } else {
          notifications.show({
            title: '删除失败',
            message: response.message || '删除汇率失败',
            color: 'red',
            withCloseButton: true,
            autoClose: 3000,
          });
        }
      } catch (error: any) {
        console.error('删除汇率失败:', error);
        notifications.show({
          title: '删除失败',
          message: error?.message || '删除汇率失败',
          color: 'red',
          withCloseButton: true,
          autoClose: 3000,
        });
      }
    }
  };

  // 保存表单
  const handleSave = async () => {
    if (!validateForm()) {
      notifications.show({
        title: '表单验证失败',
        message: '请检查表单中的错误信息',
        color: 'red',
        withCloseButton: true,
        autoClose: 3000,
      });
      return;
    }

    try {
      const apiParams = convertDisplayToApi(formData);
      
      // 如果是编辑，需要添加id
      if (selectedItem) {
        apiParams.id = Number(selectedItem.id);
      }

      const response = await saveCurrencyRate(apiParams);
      if (response.code === 200) {
        setModalType(null);
        setSelectedItem(null);
        // 刷新列表
        await loadCurrencyRates();
        notifications.show({
          title: selectedItem ? '编辑成功' : '新增成功',
          message: `已成功${selectedItem ? '更新' : '添加'} ${formData.currencyName} (${formData.currencyCode}) 的汇率信息`,
          color: 'green',
          withCloseButton: true,
          autoClose: 3000,
        });
      } else {
        notifications.show({
          title: selectedItem ? '编辑失败' : '新增失败',
          message: response.message || `${selectedItem ? '更新' : '添加'}汇率失败`,
          color: 'red',
          withCloseButton: true,
          autoClose: 3000,
        });
      }
    } catch (error: any) {
      console.error('保存汇率失败:', error);
      notifications.show({
        title: selectedItem ? '编辑失败' : '新增失败',
        message: error?.message || `${selectedItem ? '更新' : '添加'}汇率失败`,
        color: 'red',
        withCloseButton: true,
        autoClose: 3000,
      });
    }
  };

  // 批量操作
  const handleBatchStatus = async (status: 'enabled' | 'disabled') => {
    if (selectedIds.length === 0) {
      notifications.show({
        title: '提示',
        message: '请先选择要操作的汇率',
        color: 'blue',
        withCloseButton: true,
        autoClose: 3000,
      });
      return;
    }

    try {
      // 批量更新状态
      const updatePromises = selectedIds.map(async (id) => {
        const item = data.find((d) => d.id === id);
        if (!item) return;

        const apiParams: SaveCurrencyRateParams = {
          id: Number(id),
          currency: item.currencyName,
          currencyCode: item.currencyCode,
          rate: item.rate,
          status: status === 'enabled' ? 1 : 0,
        };

        return saveCurrencyRate(apiParams);
      });

      await Promise.all(updatePromises);

      setSelectedIds([]);
      // 刷新列表
      await loadCurrencyRates();
      notifications.show({
        title: '批量操作成功',
        message: `已成功${status === 'enabled' ? '启用' : '禁用'} ${selectedIds.length} 条汇率`,
        color: 'green',
        withCloseButton: true,
        autoClose: 3000,
      });
    } catch (error: any) {
      console.error('批量操作失败:', error);
      notifications.show({
        title: '批量操作失败',
        message: error?.message || '批量操作失败',
        color: 'red',
        withCloseButton: true,
        autoClose: 3000,
      });
    }
  };

  // 切换选择
  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  // 全选/取消全选
  const toggleSelectAll = () => {
    if (selectedIds.length === data.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(data.map((item) => item.id));
    }
  };

  // 处理搜索变化（使用防抖优化）
  const handleSearchChange = (value: string) => {
    setSearchCode(value);
    setCurrentPage(1);
    // 注意：实际搜索会在useEffect中触发，这里不需要立即调用API
  };

  // 处理状态筛选变化
  const handleStatusFilterChange = (value: 'all' | 'enabled' | 'disabled') => {
    setStatusFilter(value);
    setCurrentPage(1);
    // 注意：实际搜索会在useEffect中触发，这里不需要立即调用API
  };

  // 处理每页条数变化
  const handlePageSizeChange = (value: string) => {
    setPageSize(Number(value));
    setCurrentPage(1); // 切换每页条数时重置到第一页
  };

  // 处理表单数据变化
  const handleFormDataChange = (newData: Partial<typeof formData>) => {
    setFormData((prev) => ({ ...prev, ...newData }));
  };

  // 处理表单重置
  const handleFormReset = () => {
    setFormData({
      currencyName: '',
      currencyCode: '',
      rate: '',
      status: 'enabled',
    });
    setFormErrors({ currencyName: '', currencyCode: '', rate: '' });
  };

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto p-6 md:p-8">
        {/* 工具栏 */}
        <ExchangeRateToolbar
          searchCode={searchCode}
          onSearchChange={handleSearchChange}
          statusFilter={statusFilter}
          onStatusFilterChange={handleStatusFilterChange}
          selectedCount={selectedIds.length}
          onBatchEnable={() => handleBatchStatus('enabled')}
          onBatchDisable={() => handleBatchStatus('disabled')}
          onAdd={handleAdd}
        />

        {/* 表格 */}
        <ExchangeRateTable
          data={data}
          selectedIds={selectedIds}
          onToggleSelect={toggleSelect}
          onToggleSelectAll={toggleSelectAll}
          onEdit={handleEdit}
          onDelete={handleDeleteConfirm}
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={total}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={handlePageSizeChange}
        />
      </div>

      {/* 表单弹窗 */}
      <ExchangeRateForm
        opened={modalType === 'form'}
        onClose={() => setModalType(null)}
        formData={formData}
        formErrors={formErrors}
        selectedItem={selectedItem}
        onFormDataChange={handleFormDataChange}
        onSave={handleSave}
        onReset={handleFormReset}
      />

      {/* 删除确认弹窗 */}
      <DeleteConfirmModal
        opened={modalType === 'delete'}
        onClose={() => {
          setModalType(null);
          setSelectedItem(null);
        }}
        onConfirm={handleDelete}
        title="确认删除"
        itemName={selectedItem ? `${selectedItem.currencyName} (${selectedItem.currencyCode})` : ''}
      />
    </div>
  );
}
