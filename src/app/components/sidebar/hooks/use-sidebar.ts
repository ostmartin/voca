import { useState } from 'react';

export function useSidebar() {
	const [IS_COLLAPSED, SET_IS_COLLAPSED] = useState(false);

	function toggleSidebar() {
		SET_IS_COLLAPSED((collapsed) => !collapsed);
	}

	return {
		isCollapsed: IS_COLLAPSED,
		toggleSidebar,
		toggleLabel: IS_COLLAPSED ? 'Expand sidebar' : 'Collapse sidebar',
	};
}
