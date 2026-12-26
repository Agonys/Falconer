<script lang="ts">
  import { inAppNotices } from '@renderer/stores/inAppNotices.svelte';
  import {
    type InAppNotification,
    inAppNotificationTitle,
  } from '@shared/notifications/inAppNotifications';
  import NoticeCard from './NoticeCard.svelte';

  interface Props {
    notification: InAppNotification;
  }

  let { notification }: Props = $props();
</script>

<NoticeCard
  title={inAppNotificationTitle(notification.kind)}
  characterName={notification.characterName}
  raisedAt={notification.raisedAt}
  onDismiss={() => inAppNotices.dismiss(notification.id)}
>
  <p>{notification.text}</p>
</NoticeCard>
