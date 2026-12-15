#!/bin/bash
# Vercel "Ignored Build Step": thoát 0 = BỎ QUA deploy, thoát 1 = deploy.
# Bỏ qua khi từ lần deploy thành công trước tới giờ chỉ sửa file ghi chú (CLAUDE.md, README.md, seo/*.md).
# Lý do: mỗi lần deploy web chính, toàn bộ trang SP/bài viết đã lưu sẵn bị xóa → khách đầu tiên phải chờ dựng lại.
# Không có mốc so sánh (lần đầu, nhánh mới, mốc không còn trong bản clone) → luôn deploy cho an toàn.
PREV="$VERCEL_GIT_PREVIOUS_SHA"
if [ -z "$PREV" ]; then echo "Khong co moc truoc -> deploy"; exit 1; fi
git cat-file -e "$PREV^{commit}" 2>/dev/null || git fetch --quiet --depth=50 origin "$PREV" 2>/dev/null
if ! git cat-file -e "$PREV^{commit}" 2>/dev/null; then echo "Khong tim thay $PREV -> deploy"; exit 1; fi
CHANGED=$(git diff --name-only "$PREV" HEAD) || { echo "Loi so sanh -> deploy"; exit 1; }
echo "File doi tu $PREV:"; echo "$CHANGED"
if [ -z "$CHANGED" ]; then echo "Khong doi gi -> deploy"; exit 1; fi
if echo "$CHANGED" | grep -qvE '^(CLAUDE\.md|README\.md|seo/.*\.md)$'; then echo "Co doi code -> deploy"; exit 1; fi
echo "Chi sua ghi chu -> bo qua deploy"; exit 0
