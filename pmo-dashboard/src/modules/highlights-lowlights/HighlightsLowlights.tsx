/**
 * Highlights & Lowlights Module
 * Displays project highlights and lowlights in a two-column grid
 */

import React from 'react';
import styled from 'styled-components';
import { IHighlightsLowlightsProps, IHighlightItemProps } from './contracts';

const Container = styled.div`
  background: #f2f2f4;
  padding: 20px;
  border-radius: 8px;
  border-left: 4px solid #9e1f63;
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 15px;
  }
`;

const Column = styled.div`
  display: flex;
  flex-direction: column;
`;

const Header = styled.div`
  font-weight: 600;
  color: #424046;
  margin-bottom: 10px;
  font-size: 16px;
  font-family: 'Open Sans', sans-serif;
`;

const ItemList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const Item = styled.div`
  color: #3a3a3a;
  line-height: 1.7;
  padding-left: 15px;
  position: relative;
  font-size: 13px;
  font-family: 'Open Sans', sans-serif;

  strong {
    color: #1a1a1a;
    font-weight: 600;
  }

  &::before {
    content: '▸';
    position: absolute;
    left: 0;
    color: #e05e3d;
  }
`;

const LoadingSkeleton = styled.div`
  height: 20px;
  background: linear-gradient(
    90deg,
    rgba(255, 255, 255, 0.3) 0%,
    rgba(255, 255, 255, 0.6) 50%,
    rgba(255, 255, 255, 0.3) 100%
  );
  border-radius: 4px;
  margin-bottom: 8px;
  animation: shimmer 1.5s infinite;

  @keyframes shimmer {
    0% {
      transform: translateX(-100%);
    }
    100% {
      transform: translateX(100%);
    }
  }
`;

const HighlightItem: React.FC<IHighlightItemProps> = ({ item }) => {
  const projectName = item.project_name || 'General';
  const description = item.description || '';

  return (
    <Item>
      <strong>{projectName}:</strong> {description}
    </Item>
  );
};

const LoadingState: React.FC = () => (
  <Grid>
    <Column>
      <Header>Highlights</Header>
      <ItemList>
        {[1, 2, 3, 4, 5].map(i => (
          <LoadingSkeleton key={`h-${i}`} />
        ))}
      </ItemList>
    </Column>
    <Column>
      <Header>Lowlights</Header>
      <ItemList>
        {[1, 2, 3, 4, 5].map(i => (
          <LoadingSkeleton key={`l-${i}`} />
        ))}
      </ItemList>
    </Column>
  </Grid>
);

export const HighlightsLowlights: React.FC<IHighlightsLowlightsProps> = ({
  highlights,
  lowlights,
  isLoading = false,
}) => {
  if (isLoading) {
    return (
      <Container>
        <LoadingState />
      </Container>
    );
  }

  return (
    <Container>
      <Grid data-bind="hlGrid">
        <Column>
          <Header>Highlights</Header>
          <ItemList data-bind="highlightsList">
            {highlights.length > 0 ? (
              highlights.map((highlight, index) => (
                <HighlightItem
                  key={`highlight-${highlight.id || index}`}
                  item={highlight}
                  type="highlight"
                />
              ))
            ) : (
              <Item>No highlights available</Item>
            )}
          </ItemList>
        </Column>
        <Column>
          <Header>Lowlights</Header>
          <ItemList data-bind="lowlightsList">
            {lowlights.length > 0 ? (
              lowlights.map((lowlight, index) => (
                <HighlightItem
                  key={`lowlight-${lowlight.id || index}`}
                  item={lowlight}
                  type="lowlight"
                />
              ))
            ) : (
              <Item>No lowlights available</Item>
            )}
          </ItemList>
        </Column>
      </Grid>
    </Container>
  );
};