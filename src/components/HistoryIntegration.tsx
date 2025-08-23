import React from 'react';
import HistoryWorldClass from './HistoryWorldClass';

interface HistoryItem {
  id: string;
  title?: string;
  contentType: string;
  content: any;
  platform?: string;
  timestamp: Date | number;
  tags?: string[];
  userInput?: string;
}

interface HistoryIntegrationProps {
  history: HistoryItem[];
  setHistory: (history: HistoryItem[]) => void;
  onNavigateToTab?: (tabId: string) => void;
}

const HistoryIntegration: React.FC<HistoryIntegrationProps> = ({
  history,
  setHistory,
  onNavigateToTab,
}) => {
  const historyItems = history.map(item => {
    // Extract content from the modern output field
    const output = (item as any).output ?? (item as any).content;
    let contentString = '';

    if (output) {
      if (output.type === 'text') {
        // For text outputs, extract the content field
        contentString = output.content || '';
      } else if (output.type === 'image') {
        // For image outputs, show a friendly message
        contentString = '[Image generated]';
      } else if (typeof output === 'string') {
        // Direct string content
        contentString = output;
      } else {
        // For other structured outputs, stringify them
        contentString = JSON.stringify(output, null, 2);
      }
    } else {
      // Legacy fallback for old content field
      contentString = typeof (item as any).content === 'string' ? (item as any).content : JSON.stringify((item as any).content || '');
    }

    return {
      id: item.id,
      title: item.title || `${item.contentType} Content`,
      type: item.contentType === 'YoutubeChannelStats' ? 'analytics' as const :
            item.contentType === 'ChannelAnalysis' ? 'analytics' as const :
            item.contentType === 'ThumbnailMaker' ? 'image' as const :
            item.contentType === 'ContentStrategy' ? 'strategy' as const : 'text' as const,
      content: contentString,
      platform: item.platform || 'Multi-Platform',
      timestamp: item.timestamp,
      tags: item.tags || [],
      starred: !!(item as any).isFavorite,
      userInput: (item as any).userInput || item.title || '',
    };
  });

  // Rating handler function
  const handleUpdateItemRating = (itemId: string, rating: 1 | -1 | 0) => {
    const updatedHistory = history.map(item =>
      item.id === itemId
        ? { ...item, rating }
        : item
    );
    setHistory(updatedHistory);

    // Show confirmation message
    const confirmationMessage = rating === 1
      ? "Thank you for your positive feedback! 🎉"
      : rating === -1
        ? "Thank you for sharing your experience. We'll work to improve! 💪"
        : "Rating removed";

    // Create and show a temporary confirmation message
    const messageEl = document.createElement('div');
    messageEl.innerHTML = `
      <div style="
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, #0f172a, #1e293b);
        color: white;
        padding: 12px 20px;
        border-radius: 8px;
        box-shadow: 0 10px 25px rgba(0,0,0,0.3);
        border: 1px solid #334155;
        z-index: 9999;
        animation: slideIn 0.3s ease-out;
        font-size: 14px;
        font-weight: 500;
        max-width: 300px;
      ">
        ${confirmationMessage}
      </div>
      <style>
        @keyframes slideIn {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOut {
          from { transform: translateX(0); opacity: 1; }
          to { transform: translateX(100%); opacity: 0; }
        }
      </style>
    `;

    document.body.appendChild(messageEl);

    // Auto-remove after 3 seconds
    setTimeout(() => {
      if (messageEl.firstElementChild) {
        (messageEl.firstElementChild as HTMLElement).style.animation = 'slideOut 0.3s ease-in';
        setTimeout(() => {
          if (document.body.contains(messageEl)) {
            document.body.removeChild(messageEl);
          }
        }, 300);
      }
    }, 3000);
  };

  return (
    <HistoryWorldClass
      historyItems={historyItems}
      onViewItem={(item) => {
        console.log("=== HISTORY ITEM DEBUG ===");
        console.log("Clicked item:", item);
        console.log("Clicked item keys:", Object.keys(item));
        console.log("Clicked item content:", item.content);
        console.log("Clicked item userInput:", item.userInput);

        console.log("Available history items:", history.map(h => ({
          id: h.id,
          contentType: h.contentType,
          hasContent: !!(h as any).content,
          hasOutput: !!(h as any).output,
          output: (h as any).output,
          content: (h as any).content,
          userInput: h.userInput,
          allKeys: Object.keys(h)
        })));

        // Find the original history item to get full input and output
        const originalItem = history.find(h => h.id === item.id);
        console.log("Original item found:", originalItem);
        console.log("Original item output:", (originalItem as any)?.output);
        console.log("Original item content:", (originalItem as any)?.content);

        if (originalItem) {
          console.log("Original item keys:", Object.keys(originalItem));
          console.log("Original item full structure:", JSON.stringify(originalItem, null, 2));
        }

        // Use the item directly if original not found, or create a fallback
        const itemToShow = originalItem || item;

        // Extract content from the modern output field
        let displayContent = '';
        const output = (itemToShow as any).output ?? (itemToShow as any).content;

        if (output) {
          if (output.type === 'text') {
            displayContent = output.content || '';
          } else if (output.type === 'image') {
            displayContent = '[Image generated - Base64 data available]';
          } else if (typeof output === 'string') {
            displayContent = output;
          } else {
            displayContent = JSON.stringify(output, null, 2);
          }
        } else {
          // Try the legacy content field as fallback
          displayContent = itemToShow.content || item.content || 'No content available';
        }

        const displayInput = (itemToShow as any).userInput || item.userInput || item.title || 'No input provided';

        console.log("Final display content:", displayContent);
        console.log("Final display input:", displayInput);

        // Create a detailed view using the app's design system
        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 z-50 flex items-center justify-center p-4';
        modal.style.cssText = `
          background: rgba(0, 0, 0, 0.8);
          backdrop-filter: blur(8px);
        `;

        modal.onclick = () => {
          modal.classList.add('animate-out', 'fade-out-0');
          setTimeout(() => modal.remove(), 200);
        };

        const content = document.createElement('div');
        content.className = 'glass-card w-full max-w-4xl max-h-[90vh] overflow-y-auto';
        content.style.cssText = `
          background: hsl(var(--background-glass));
          backdrop-filter: blur(20px);
          border: 1px solid hsl(var(--border-secondary));
          border-radius: 16px;
          padding: 32px;
          color: hsl(var(--text-primary));
          box-shadow: var(--shadow-glow);
          animation: modalEnter 0.3s ease-out forwards;
        `;

        content.onclick = (e) => e.stopPropagation();

        const contentType = item.type === 'text' ? 'Content Idea' :
                           item.type === 'image' ? 'Image Idea' :
                           item.type === 'video' ? 'Video Idea' :
                           item.type === 'analytics' ? 'Analytics' :
                           item.type === 'strategy' ? 'Strategy' :
                           item.type.charAt(0).toUpperCase() + item.type.slice(1);

        content.innerHTML = `
          <style>
            @keyframes modalEnter {
              from { transform: scale(0.95); opacity: 0; }
              to { transform: scale(1); opacity: 1; }
            }
          </style>
          <div class="flex justify-between items-start mb-6 pb-4 border-b border-border-secondary">
            <div class="space-y-2">
              <h2 class="text-3xl font-bold gradient-text">
                ${contentType} for ${item.platform}
              </h2>
              <div class="flex items-center gap-3 text-sm text-text-secondary">
                <span class="px-3 py-1 bg-gradient-primary text-white rounded-full text-xs font-medium">Generator</span>
                <span>•</span>
                <span>${new Date(item.timestamp).toLocaleDateString()} ${new Date(item.timestamp).toLocaleTimeString()}</span>
              </div>
            </div>
            <button id="close-modal" class="p-2 rounded-lg hover:bg-[hsl(var(--background-secondary))] transition-colors text-text-tertiary hover:text-text-primary">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
              </svg>
            </button>
          </div>

          <div class="space-y-6">
            <div class="space-y-3">
              <h3 class="text-xl font-semibold text-text-primary flex items-center gap-2">
                <div class="w-2 h-2 rounded-full bg-accent-purple"></div>
                User Input
              </h3>
              <div class="p-4 rounded-xl bg-[hsl(var(--background-secondary))] border border-border-primary">
                <p class="text-text-primary leading-relaxed whitespace-pre-wrap">${displayInput}</p>
              </div>
            </div>

            <div class="space-y-3">
              <h3 class="text-xl font-semibold text-text-primary flex items-center gap-2">
                <div class="w-2 h-2 rounded-full bg-accent-cyan"></div>
                Generated Output
              </h3>
              <div class="p-4 rounded-xl bg-[hsl(var(--background-secondary))] border border-border-primary">
                <div class="text-text-primary leading-relaxed whitespace-pre-wrap">${
                  typeof displayContent === 'object' ?
                    JSON.stringify(displayContent, null, 2) :
                    displayContent
                }</div>
              </div>
            </div>
          </div>

          <div class="flex justify-end gap-3 mt-8 pt-4 border-t border-border-secondary">
            <button id="copy-btn" class="px-4 py-2 bg-gradient-primary text-white rounded-lg hover:shadow-design-md transition-all duration-200 text-sm font-medium">
              Copy Content
            </button>
            <button id="close-btn" class="px-4 py-2 glass-card hover:bg-[hsl(var(--background-secondary))] text-text-primary rounded-lg transition-colors text-sm font-medium">
              Close
            </button>
          </div>
        `;

        modal.appendChild(content);
        document.body.appendChild(modal);

        // Add event listeners
        const closeBtn = content.querySelector('#close-modal');
        const closeBtnFooter = content.querySelector('#close-btn');
        const copyBtn = content.querySelector('#copy-btn');

        const closeModal = () => {
          modal.classList.add('animate-out', 'fade-out-0');
          setTimeout(() => modal.remove(), 200);
        };

        if (closeBtn) closeBtn.addEventListener('click', closeModal);
        if (closeBtnFooter) closeBtnFooter.addEventListener('click', closeModal);
        if (copyBtn) {
          copyBtn.addEventListener('click', () => {
            navigator.clipboard.writeText(displayContent.toString());
            copyBtn.textContent = 'Copied!';
            setTimeout(() => {
              copyBtn.textContent = 'Copy Content';
            }, 2000);
          });
        }
      }}
      onDeleteItem={(itemId) => {
        const confirmDelete = confirm("Are you sure you want to delete this item?");
        if (confirmDelete) {
          const updatedHistory = history.filter(item => item.id !== itemId);
          setHistory(updatedHistory);
        }
      }}
      onStarItem={(itemId) => {
        console.log("Starring item:", itemId);
      }}
      onExportItems={(items) => {
        if (items.length === 0) {
          alert("Please select items to export first");
          return;
        }

        // Create CSV export
        const exportAsCSV = () => {
          const headers = [
            "ID",
            "Title",
            "Type",
            "Platform",
            "Content",
            "User Input",
            "Timestamp",
            "Tags",
            "Starred",
            "Rating",
            "Performance",
            "Views"
          ];

          const csvRows = [
            headers.join(","),
            ...items.map(item => [
              `"${item.id}"`,
              `"${item.title || 'Untitled'}"`,
              `"${item.type}"`,
              `"${item.platform}"`,
              `"${(item.content || '').replace(/"/g, '""').substring(0, 500)}"`,
              `"${(item.userInput || '').replace(/"/g, '""').substring(0, 300)}"`,
              `"${new Date(item.timestamp).toISOString()}"`,
              `"${(item.tags || []).join('; ')}"`,
              `"${item.starred ? 'Yes' : 'No'}"`,
              `"${item.rating || 'None'}"`,
              `"${item.performance || 'N/A'}"`,
              `"${item.views || 'N/A'}"`
            ].join(","))
          ];

          const csvContent = csvRows.join("\n");
          const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
          const link = document.createElement("a");
          const url = URL.createObjectURL(blob);
          link.setAttribute("href", url);
          link.setAttribute("download", `history_export_${new Date().toISOString().split('T')[0]}.csv`);
          link.style.visibility = 'hidden';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        };

        // Create JSON export
        const exportAsJSON = () => {
          const exportData = {
            exportDate: new Date().toISOString(),
            totalItems: items.length,
            items: items.map(item => ({
              id: item.id,
              title: item.title,
              type: item.type,
              platform: item.platform,
              content: item.content,
              userInput: item.userInput,
              timestamp: item.timestamp,
              tags: item.tags,
              starred: item.starred,
              rating: item.rating,
              performance: item.performance,
              views: item.views,
              thumbnail: item.thumbnail
            }))
          };

          const jsonContent = JSON.stringify(exportData, null, 2);
          const blob = new Blob([jsonContent], { type: "application/json;charset=utf-8;" });
          const link = document.createElement("a");
          const url = URL.createObjectURL(blob);
          link.setAttribute("href", url);
          link.setAttribute("download", `history_export_${new Date().toISOString().split('T')[0]}.json`);
          link.style.visibility = 'hidden';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        };

        // Show export options
        const choice = window.confirm(
          `Export ${items.length} selected items.\n\nOK = CSV format\nCancel = JSON format`
        );

        if (choice) {
          exportAsCSV();
        } else {
          exportAsJSON();
        }
      }}
      updateItemRating={handleUpdateItemRating}
      onNavigateToTab={onNavigateToTab}
    />
  );
};

export default HistoryIntegration;
