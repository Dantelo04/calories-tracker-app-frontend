import React from "react";
import { Image, ImageContentFit, ImageStyle } from "expo-image";
import { StyleProp } from "react-native";

interface MealImageProps {
  /** Short-lived presigned GET URL the backend attaches per fetch. */
  uri: string;
  /** Stable S3 object key — used as the disk cache key so the rotating
   *  presigned URL doesn't cause a re-download every view. */
  cacheKey?: string | null;
  style?: StyleProp<ImageStyle>;
  contentFit?: ImageContentFit;
  transition?: number;
}

/**
 * Meal photo with stable disk caching. The presigned `uri` changes on every
 * fetch (re-signed, 1h TTL), so we key the cache by the stable `photoKey`
 * instead of the URL — otherwise expo-image re-downloads each time.
 */
export const MealImage = ({
  uri,
  cacheKey,
  style,
  contentFit = "cover",
  transition = 200,
}: MealImageProps) => (
  <Image
    source={{ uri, cacheKey: cacheKey ?? undefined }}
    cachePolicy="memory-disk"
    style={style}
    contentFit={contentFit}
    transition={transition}
  />
);
