/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { AppLayout } from './components/layout/AppLayout';
import { ToastContainer } from './components/common/ToastContainer';
import { DashboardView } from './components/dashboard/DashboardView';
import { UserProfileView } from './components/profile/UserProfileView';
import { UserManagementView } from './components/users/UserManagementView';
import { SubmitWorkView } from './components/submit/SubmitWorkView';
import { SubmissionHistoryView } from './components/history/SubmissionHistoryView';
import { PendingApprovalsView } from './components/approvals/PendingApprovalsView';
import { SubmissionChecklistView } from './components/checklist/SubmissionChecklistView';
import { SystemSettingsView } from './components/settings/SystemSettingsView';
import { LoginView } from './components/auth/LoginView';
import { DocumentPrintView } from './components/print/DocumentPrintView';
import { DocumentTypesManagementView } from './components/doctypes/DocumentTypesManagementView';
import { DocumentNumberSettingsView } from './components/docnumbers/DocumentNumberSettingsView';

const MainContent: React.FC = () => {
  const { activeTab, toasts, removeToast, isAuthenticated } = useApp();

  if (!isAuthenticated) {
    return (
      <>
        <ToastContainer toasts={toasts} onRemove={removeToast} />
        <LoginView />
      </>
    );
  }

  return (
    <>
      <ToastContainer toasts={toasts} onRemove={removeToast} />
      <AppLayout>
        {activeTab === 'overview' && <DashboardView />}
        {activeTab === 'profile' && <UserProfileView />}
        {activeTab === 'submit' && <SubmitWorkView />}
        {activeTab === 'history' && <SubmissionHistoryView />}
        {activeTab === 'print' && <DocumentPrintView />}
        {activeTab === 'doc-types' && <DocumentTypesManagementView />}
        {activeTab === 'doc-numbers' && <DocumentNumberSettingsView />}
        {activeTab === 'approvals' && <PendingApprovalsView />}
        {activeTab === 'checklist' && <SubmissionChecklistView />}
        {activeTab === 'users' && <UserManagementView />}
        {activeTab === 'settings' && <SystemSettingsView />}
      </AppLayout>
    </>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}
