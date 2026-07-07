import ArrowBackOutlined from '@mui/icons-material/ArrowBackOutlined'
import AutorenewOutlined from '@mui/icons-material/AutorenewOutlined'
import DeleteOutlineOutlined from '@mui/icons-material/DeleteOutlineOutlined'
import EditOutlined from '@mui/icons-material/EditOutlined'
import {
  Alert,
  App as AntDesignApp,
  Button,
  Descriptions,
  Empty,
  List,
  Space,
  Spin,
  Table,
} from 'antd'
import type { TableProps } from 'antd'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AppLayout } from '../../../../app/layout/AppLayout'
import { getRequestErrorMessage } from '../../../../shared/http/getRequestErrorMessage'
import { LocationFormModal } from '../../components/LocationFormModal'
import type { LocationFormValues } from '../../components/LocationFormModal'
import { LocationRemoveModal } from '../../components/LocationRemoveModal'
import { LocationStatusModal } from '../../components/LocationStatusModal'
import type { LocationStatusFormValues } from '../../components/LocationStatusModal'
import { useDeleteLocation } from '../../hooks/useDeleteLocation'
import { useLocationDetails } from '../../hooks/useLocationDetails'
import { useUpdateLocation } from '../../hooks/useUpdateLocation'
import { useUpdateLocationStatus } from '../../hooks/useUpdateLocationStatus'
import { locationService } from '../../services/locationService'
import {
  getLocationStatusLabel,
  getLocationTypeLabel,
  locationStatusOptions,
  locationTypeOptions,
  type LocationEquipment,
  type LocationHistoryItem,
} from '../../types/location'
import { Container, HeaderRow, SectionCard, SectionTitle } from './styles'

function buildLocationPayload(values: LocationFormValues) {
  return {
    code: values.code.trim(),
    name: values.name.trim(),
    type: values.type,
    building: values.building?.trim() || undefined,
    floor: values.floor?.trim() || undefined,
    room: values.room?.trim() || undefined,
    description: values.description?.trim() || null,
    status: values.status,
  }
}

const equipmentColumns: TableProps<LocationEquipment>['columns'] = [
  { title: 'Nome', dataIndex: 'name', key: 'name' },
  { title: 'Modelo', dataIndex: 'model', key: 'model' },
  { title: 'Status', dataIndex: 'status', key: 'status' },
]

export function LocationDetailsPage() {
  const { message: messageApi } = AntDesignApp.useApp()
  const navigate = useNavigate()
  const { locationId } = useParams()

  const [isFormModalOpen, setIsFormModalOpen] = useState(false)
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false)
  const [isRemoveModalOpen, setIsRemoveModalOpen] = useState(false)

  const [equipmentList, setEquipmentList] = useState<LocationEquipment[]>([])
  const [historyList, setHistoryList] = useState<LocationHistoryItem[]>([])
  const [isLoadingExtra, setIsLoadingExtra] = useState(true)

  const locationQuery = useLocationDetails(locationId)
  const updateLocation = useUpdateLocation()
  const updateLocationStatus = useUpdateLocationStatus()
  const deleteLocation = useDeleteLocation()

  const location = locationQuery.data

  useEffect(() => {
    async function loadExtras() {
      if (!locationId) {
        setIsLoadingExtra(false)
        return
      }

      setIsLoadingExtra(true)

      try {
        const [equipmentResult, historyResult] = await Promise.all([
          locationService.getLocationEquipment(locationId),
          locationService.getLocationHistory(locationId),
        ])
        setEquipmentList(equipmentResult.data)
        setHistoryList(historyResult.data)
      } catch (error) {
        messageApi.error(getRequestErrorMessage(error))
      } finally {
        setIsLoadingExtra(false)
      }
    }

    void loadExtras()
  }, [locationId, messageApi])

  const isLoading = locationQuery.isLoading || isLoadingExtra
  const loadError =
    (!locationId ? 'ID do local não encontrado na rota.' : '') || locationQuery.errorMessage

  async function handleSubmitForm(values: LocationFormValues) {
    if (!location) return

    try {
      await updateLocation.update({
        locationId: location.id,
        payload: buildLocationPayload(values),
      })
      await locationQuery.reload()
      messageApi.success('Local atualizado com sucesso.')
      setIsFormModalOpen(false)
    } catch (error) {
      messageApi.error(getRequestErrorMessage(error))
    }
  }

  async function handleSubmitStatus(values: LocationStatusFormValues) {
    if (!location) return

    try {
      await updateLocationStatus.updateStatus({
        locationId: location.id,
        payload: { status: values.status, note: values.note?.trim() || null },
      })
      await locationQuery.reload()
      messageApi.success('Situação atualizada com sucesso.')
      setIsStatusModalOpen(false)
    } catch (error) {
      messageApi.error(getRequestErrorMessage(error))
    }
  }

  async function handleConfirmRemove() {
    if (!location) return

    try {
      await deleteLocation.remove(location.id)
      messageApi.success('Local excluído com sucesso.')
      navigate('/locations')
    } catch (error) {
      messageApi.error(getRequestErrorMessage(error))
    }
  }

  if (isLoading) {
    return (
      <AppLayout currentPage="Localizações">
        <Container>
          <Spin /> Carregando local...
        </Container>
      </AppLayout>
    )
  }

  if (loadError || !location) {
    return (
      <AppLayout currentPage="Localizações">
        <Container>
          <Alert
            showIcon
            message="Local não encontrado"
            description={loadError || 'Não foi possível exibir este local.'}
            type="error"
          />
        </Container>
      </AppLayout>
    )
  }

  return (
    <AppLayout currentPage="Localizações">
      <Container>
        <HeaderRow>
          <Button icon={<ArrowBackOutlined fontSize="small" />} onClick={() => navigate('/locations')}>
            Voltar
          </Button>

          <Space>
            <Button icon={<EditOutlined fontSize="small" />} onClick={() => setIsFormModalOpen(true)}>
              Editar
            </Button>
            <Button
              icon={<AutorenewOutlined fontSize="small" />}
              onClick={() => setIsStatusModalOpen(true)}
            >
              Mudar situação
            </Button>
            <Button
              danger
              icon={<DeleteOutlineOutlined fontSize="small" />}
              onClick={() => setIsRemoveModalOpen(true)}
            >
              Excluir
            </Button>
          </Space>
        </HeaderRow>

        <SectionCard>
          <SectionTitle>{location.name}</SectionTitle>
          <Descriptions bordered column={2} size="middle">
            <Descriptions.Item label="Código">{location.code}</Descriptions.Item>
            <Descriptions.Item label="Tipo">{getLocationTypeLabel(location.type)}</Descriptions.Item>
            <Descriptions.Item label="Situação">
              {getLocationStatusLabel(location.status)}
            </Descriptions.Item>
            <Descriptions.Item label="Equipamentos">{location.equipmentCount}</Descriptions.Item>
            <Descriptions.Item label="Prédio">{location.building || 'Não informado'}</Descriptions.Item>
            <Descriptions.Item label="Andar">{location.floor || 'Não informado'}</Descriptions.Item>
            <Descriptions.Item label="Sala">{location.room || 'Não informado'}</Descriptions.Item>
            <Descriptions.Item label="Descrição" span={2}>
              {location.description || 'Sem descrição'}
            </Descriptions.Item>
          </Descriptions>
        </SectionCard>

        <SectionCard>
          <SectionTitle>Equipamentos vinculados</SectionTitle>
          <Table
            columns={equipmentColumns}
            dataSource={equipmentList}
            rowKey="id"
            pagination={false}
            locale={{ emptyText: <Empty description="Nenhum equipamento vinculado." /> }}
          />
        </SectionCard>

        <SectionCard>
          <SectionTitle>Histórico de movimentações</SectionTitle>
          <List
            dataSource={historyList}
            locale={{ emptyText: 'Nenhum evento registrado.' }}
            renderItem={(item) => (
              <List.Item>
                <List.Item.Meta title={item.title} description={item.description} />
              </List.Item>
            )}
          />
        </SectionCard>

        <LocationFormModal
          location={location}
          mode="edit"
          open={isFormModalOpen}
          confirmLoading={updateLocation.isLoading}
          statusOptions={locationStatusOptions}
          typeOptions={locationTypeOptions}
          onCancel={() => setIsFormModalOpen(false)}
          onSubmit={handleSubmitForm}
        />

        <LocationStatusModal
          location={location}
          open={isStatusModalOpen}
          confirmLoading={updateLocationStatus.isLoading}
          statusOptions={locationStatusOptions}
          onCancel={() => setIsStatusModalOpen(false)}
          onSubmit={handleSubmitStatus}
        />

        <LocationRemoveModal
          location={location}
          open={isRemoveModalOpen}
          confirmLoading={deleteLocation.isLoading}
          onCancel={() => setIsRemoveModalOpen(false)}
          onConfirm={handleConfirmRemove}
        />
      </Container>
    </AppLayout>
  )
}