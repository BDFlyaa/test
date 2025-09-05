// User接口定义
interface User {
    id: string;
    name: string;
    age: number;
}

/**
 * 根据用户ID获取用户信息
 * @param id 用户ID
 * @param users 用户列表
 * @returns {User | undefined} 用户对象
 */
async function getUserById(id: string, users: User[]): Promise<User | undefined> {
    try {
        // 模拟从数据库获取数据的异步操作
        await new Promise(resolve => setTimeout(resolve, 100));
        return users.find(user => user.id === id);
    } catch (error) {
        console.error('获取用户信息时出错:', error);
        return undefined;
    }
}

// 导出函数和接口，以便其他模块使用
export { getUserById };
export type { User };

// 根据用户名获取用户信息
function getUserByName(name: string, users: User[]): User | undefined {
    return users.find(user => user.name === name);
}