import { useState, useEffect, useCallback } from 'react';
import { Container, Stack, Text, Center, Paper, Loader } from '@mantine/core';
import { MagnifyingGlass } from '@phosphor-icons/react';
import * as XLSX from 'xlsx';
import { SearchFilter } from './components/SearchFilter';
import { RegistrationCard } from './components/RegistrationCard';
import { Pagination } from './components/Pagination';
import { DetailModal } from './components/DetailModal';
import { RejectModal } from './components/RejectModal';
import { getStatusInfo, getConfigTypeName, formatFieldName, formatFieldValue } from './utils';
import type { RegistrationRecord, FilterStatus, FilterConfigType } from './types';
import { 
  getRegistrationRecords, 
  updateRegistrationRecord,
  type PaginatedResponse 
} from '../../api/registrationRecord';
import { Notifications } from '@mantine/notifications';
import { getEnterpriseId } from '../../utils/enterprise';

export default function RegistrationReview() {
  const [registrations, setRegistrations] = useState<RegistrationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState<RegistrationRecord | null>(null);
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  const [filterConfigType, setFilterConfigType] = useState<FilterConfigType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectComment, setRejectComment] = useState('');

  // 分页状态
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalItems, setTotalItems] = useState(0);

  // 加载数据
  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const params: any = {
        page: currentPage,
        pageSize: pageSize,
        enablePagination: true,
      };

      // 只获取当前企业的报名信息
      const enterpriseId = getEnterpriseId();
      if (enterpriseId) {
        params.enterpriseId = enterpriseId;
      }

      // 状态筛选
      if (filterStatus !== 'all') {
        params.status = filterStatus;
      }

      // 报名类型筛选
      if (filterConfigType !== 'all') {
        params.configType = filterConfigType;
      }

      // 搜索条件
      if (searchQuery.trim()) {
        // 判断是手机号还是姓名
        const trimmedQuery = searchQuery.trim();
        if (/^\d+$/.test(trimmedQuery)) {
          // 纯数字，可能是手机号
          params.phone = trimmedQuery;
        } else {
          // 包含文字，可能是姓名
          params.name = trimmedQuery;
        }
      }

      const response = await getRegistrationRecords(params);
      
      if (response && 'list' in response) {
        // 分页响应
        const paginatedResponse = response as PaginatedResponse<RegistrationRecord>;
        setRegistrations(paginatedResponse.list);
        setTotalItems(paginatedResponse.total);
      } else {
        // 非分页响应
        const list = Array.isArray(response) ? response : [];
        setRegistrations(list);
        setTotalItems(list.length);
      }
    } catch (error: any) {
      console.error('加载报名记录失败:', error);
      Notifications.show({
        title: '加载失败',
        message: error?.message || '加载报名记录失败，请稍后重试',
        color: 'red',
      });
      setRegistrations([]);
      setTotalItems(0);
    } finally {
      setLoading(false);
    }
  }, [currentPage, pageSize, filterStatus, filterConfigType, searchQuery]);

  // 初始加载和参数变化时重新加载
  useEffect(() => {
    loadData();
  }, [loadData]);

  // 分页计算
  const totalPages = Math.ceil(totalItems / pageSize);

  // 当筛选条件变化时重置到第一页
  const handleFilterChange = (status: FilterStatus) => {
    setFilterStatus(status);
    setCurrentPage(1);
  };

  const handleConfigTypeChange = (configType: FilterConfigType) => {
    setFilterConfigType(configType);
    setCurrentPage(1);
  };

  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
    setCurrentPage(1);
  };

  const handleApprove = async (id: number) => {
    try {
      await updateRegistrationRecord({
        id,
        status: 1,
        reviewComment: '审核通过',
      });
      
      Notifications.show({
        title: '操作成功',
        message: '审核已通过',
        color: 'green',
      });
      
      setSelectedItem(null);
      // 重新加载数据
      loadData();
    } catch (error: any) {
      console.error('审核通过失败:', error);
      Notifications.show({
        title: '操作失败',
        message: error?.message || '审核通过失败，请稍后重试',
        color: 'red',
      });
    }
  };

  const handleReject = async (id: number) => {
    try {
      await updateRegistrationRecord({
        id,
        status: 2,
        reviewComment: rejectComment || '审核未通过',
      });
      
      Notifications.show({
        title: '操作成功',
        message: '已拒绝申请',
        color: 'green',
      });
      
      setShowRejectModal(false);
      setRejectComment('');
      setSelectedItem(null);
      // 重新加载数据
      loadData();
    } catch (error: any) {
      console.error('审核拒绝失败:', error);
      Notifications.show({
        title: '操作失败',
        message: error?.message || '审核拒绝失败，请稍后重试',
        color: 'red',
      });
    }
  };

  const handleRejectClick = () => {
    setShowRejectModal(true);
  };

  const handleRejectConfirm = () => {
    if (selectedItem) {
      handleReject(selectedItem.id);
    }
  };

  // 格式化时间
  const formatDateTime = (dateTimeStr?: string | null): string => {
    if (!dateTimeStr) return '-';
    try {
      const date = new Date(dateTimeStr);
      if (isNaN(date.getTime())) {
        return dateTimeStr;
      }
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      const seconds = String(date.getSeconds()).padStart(2, '0');
      return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
    } catch (error) {
      return dateTimeStr;
    }
  };

  // 导出Excel
  const handleExport = () => {
    if (registrations.length === 0) {
      Notifications.show({
        title: '提示',
        message: '当前没有数据可导出',
        color: 'yellow',
      });
      return;
    }

    try {
      // 准备导出数据
      const excelData = registrations.map((item) => {
        const row: Record<string, any> = {
          '申请人姓名': item.name || '-',
          '手机号码': item.phone || '-',
          '电子邮箱': item.email || '-',
          '报名类型': getConfigTypeName(item.config_type),
          '状态': getStatusInfo(item.status).label,
          '完整地址': item.address_full || '-',
          '详细地址': item.address_detail || '-',
          '审核意见': item.review_comment || '-',
          '创建时间': formatDateTime(item.created_at),
          '更新时间': formatDateTime(item.updated_at),
          '审核时间': formatDateTime(item.review_time),
        };

        // 处理表单数据
        if (item.form_data && typeof item.form_data === 'object' && item.form_data !== null) {
          Object.keys(item.form_data).forEach((key) => {
            const fieldName = formatFieldName(key);
            const fieldValue = formatFieldValue(item.form_data![key]);
            row[fieldName] = fieldValue;
          });
        }

        return row;
      });

      // 创建工作簿
      const worksheet = XLSX.utils.json_to_sheet(excelData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, '报名记录');

      // 设置列宽
      const maxWidths: Record<string, number> = {};
      excelData.forEach((row) => {
        Object.keys(row).forEach((key) => {
          const value = String(row[key] || '');
          maxWidths[key] = Math.max(maxWidths[key] || 0, value.length);
        });
      });

      worksheet['!cols'] = Object.keys(maxWidths).map((key) => ({
        wch: Math.min(Math.max(maxWidths[key] || 10, 10), 50),
      }));

      // 生成文件名
      const fileName = `报名记录_${new Date().toISOString().slice(0, 10).replace(/-/g, '')}.xlsx`;

      // 导出文件
      XLSX.writeFile(workbook, fileName);

      Notifications.show({
        title: '导出成功',
        message: `已成功导出 ${excelData.length} 条记录`,
        color: 'green',
      });
    } catch (error: any) {
      console.error('导出Excel失败:', error);
      Notifications.show({
        title: '导出失败',
        message: error?.message || '导出Excel失败，请稍后重试',
        color: 'red',
      });
    }
  };

  return (
    <div style={{ height: 'calc(100vh - 92px)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      <Container size="2xl" py="xl" style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div style={{ flexShrink: 0 }}>
          <SearchFilter
            searchQuery={searchQuery}
            filterStatus={filterStatus}
            filterConfigType={filterConfigType}
            onSearchChange={handleSearchChange}
            onFilterChange={handleFilterChange}
            onConfigTypeChange={handleConfigTypeChange}
            onExport={handleExport}
          />
        </div>

        <Stack 
          gap="md" 
          style={{ 
            flex: 1, 
            overflowY: 'auto', 
            minHeight: 0,
            paddingRight: '4px'
          }}
        >
          {loading ? (
            <Center py={80} style={{ width: '100%' }}>
              <Loader size="lg" />
            </Center>
          ) : (
            <>
              {registrations.map((item) => {
                const statusInfo = getStatusInfo(item.status);

                return (
                  <RegistrationCard
                    key={item.id}
                    item={item}
                    statusInfo={statusInfo}
                    getConfigTypeName={getConfigTypeName}
                    onClick={() => setSelectedItem(item)}
                  />
                );
              })}

              {registrations.length === 0 && (
               
                  <Stack gap="md" align="center" style={{ width: '100%' }}>
                    <Paper p="2xl" radius="xl" bg="gray.1" w={80} h={80} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <MagnifyingGlass size={40} weight="duotone" className="text-slate-300" />
                    </Paper>
                    <Text c="dimmed">暂无符合条件的报名记录</Text>
                    <Text size="sm" c="dimmed">
                      试试调整搜索或筛选条件
                    </Text>
                  </Stack>
              
              )}
            </>
          )}
        </Stack>

        <div style={{ flexShrink: 0, marginTop: '16px' }}>
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
            onPageSizeChange={(size) => {
              setPageSize(size);
              setCurrentPage(1);
            }}
          />
        </div>
      </Container>

      {selectedItem && (
        <DetailModal
          opened={!!selectedItem}
          onClose={() => setSelectedItem(null)}
          item={selectedItem}
          statusInfo={getStatusInfo(selectedItem.status)}
          getConfigTypeName={getConfigTypeName}
          onApprove={handleApprove}
          onReject={handleRejectClick}
        />
      )}

      <RejectModal
        opened={showRejectModal}
        onClose={() => {
          setShowRejectModal(false);
          setRejectComment('');
        }}
        rejectComment={rejectComment}
        onCommentChange={setRejectComment}
        onConfirm={handleRejectConfirm}
      />
    </div>
  );
}
