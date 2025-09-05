// 定义筛选函数
function filterNumbersGreaterThan10(arr) {
    // 使用Array.filter方法筛选出大于10的数字
    return arr.filter(num => num > 10);
}

// 示例数组
const exampleArray = [5, 12, 8, 15, 3, 20];

// 调用函数并输出结果
const filteredNumbers = filterNumbersGreaterThan10(exampleArray);
console.log('原始数组:', exampleArray);
console.log('筛选出大于10的数字:', filteredNumbers);

// 导出函数以便其他模块使用
module.exports = filterNumbersGreaterThan10;