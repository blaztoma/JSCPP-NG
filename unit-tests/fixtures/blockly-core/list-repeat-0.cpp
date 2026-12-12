#include <iostream>
#include <vector>

using namespace std;

int main() {
    const auto& sarasas = (vector<int>(0, 7));
    cout << "[";
    for (int i = 0; i < sarasas.size(); ++i) {
        if (i > 0) cout << ", ";
        cout << sarasas[i];
    }
    cout << "]" << "\n";
    return 0;
}
