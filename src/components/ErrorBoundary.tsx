import { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { getStoredLanguage } from '../i18n/translations';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

/**
 * حدود الأخطاء لالتقاط أخطاء Firestore أو التطبيق وعرض رسالة واضحة للمستخدم
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    const isEn = getStoredLanguage() === 'en';
    return {
      hasError: true,
      message:
        error.message ||
        (isEn ? 'An unexpected error occurred in the app.' : 'حدث خطأ غير متوقع في التطبيق.'),
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('App ErrorBoundary caught error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      const isEn = getStoredLanguage() === 'en';
      let friendlyText = isEn
        ? 'An error occurred while processing data. Please try again.'
        : 'حدث خطأ أثناء معالجة البيانات. يرجى إعادة المحاولة.';
      try {
        const parsed = JSON.parse(this.state.message) as {
          error?: string;
          operationType?: string;
          path?: string;
        };
        if (parsed?.error) {
          friendlyText = isEn
            ? `Sync operation failed (${parsed.operationType ?? 'write'}): ${parsed.error}`
            : `تعذّر إتمام عملية المزامنة (${parsed.operationType ?? 'write'}): ${parsed.error}`;
        }
      } catch {
        // نص خطأ عادي
      }

      return (
        <div
          dir={isEn ? 'ltr' : 'rtl'}
          className="min-h-screen bg-[#F7F8FA] dark:bg-[#0F1215] text-[#181D24] dark:text-[#F1F4F8] flex items-center justify-center p-6"
        >
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] p-6 shadow-xl space-y-4 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/12 text-rose-600 dark:text-rose-400">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h1 className="font-display text-lg font-bold">
              {isEn ? 'Cloud Sync Alert' : 'تنبيه في المزامنة السحابية'}
            </h1>
            <p className="text-xs leading-relaxed text-[#5B6472] dark:text-[#9BA4B2] break-words">
              {friendlyText}
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.reload();
              }}
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-[#6B2D5C] px-5 py-2 text-xs font-bold text-white hover:opacity-90 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              <span>{isEn ? 'Reload App' : 'إعادة تحميل التطبيق'}</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
