<!-- File Name : ./components/layout/MainContainer.vue -->



<template>
    <div class="main-shell">
      <slot name="header" />
      <main class="main-workspace">
        <slot />
      </main>
      <slot name="footer" />
    </div>
  </template>
  
  <style scoped>
  .main-shell {
    display: flex;
    flex-direction: column;
    width: 100vw;
    height: 100dvh;
    padding: 12px;
    gap: 10px;
    background-color: #f1f5f9;
    overflow: hidden;
    box-sizing: border-box;
  }
  
  .main-workspace {
    flex: 1 1 auto;
    display: flex;
    flex-direction: column;
    min-height: 0;
    min-width: 0;
    background-color: #ffffff;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    padding: 12px;
    gap: 10px;
    box-shadow: 0 1px 3px rgba(15, 23, 42, 0.06);
    overflow: hidden;
  }
  
  @media (max-width: 768px) {
    .main-shell {
      padding: 6px;
      gap: 6px;
      height: auto;
      min-height: 100dvh;
      overflow-y: auto;
    }
    .main-workspace {
      padding: 8px;
      overflow: visible;
    }
  }
  </style>