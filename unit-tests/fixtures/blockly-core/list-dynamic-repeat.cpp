#include <algorithm>
#include <iostream>
#include <vector>

using namespace std;

int main() {
    int n = 3;
    const auto& sarasas = (vector<int>(max<int>(0, n), 7));
    cout << "[";
    for (int i = 0; i < sarasas.size(); ++i) {
        if (i > 0) cout << ", ";
        cout << sarasas[i];
    }
    cout << "]" << "\n";
    return 0;
}
