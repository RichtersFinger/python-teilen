export let configuration = {};

export const isMobile =
  navigator.userAgentData?.mobile ??
  /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
