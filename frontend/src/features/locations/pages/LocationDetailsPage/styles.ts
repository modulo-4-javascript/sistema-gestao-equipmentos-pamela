import { Card } from 'antd'
import styled from 'styled-components'

export const Container = styled.section`
  display: flex;
  flex-direction: column;
  gap: 24px;
  width: 100%;
  max-width: 1200px;
`

export const HeaderRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;

  @media (max-width: 700px) {
    flex-direction: column;
    align-items: flex-start;
  }
`

export const SectionCard = styled(Card)`
  &.ant-card {
    border-color: #dde6ee;
  }
`

export const SectionTitle = styled.h3`
  margin: 0 0 16px;
  color: #141b2b;
  font-size: 18px;
  font-weight: 700;
`