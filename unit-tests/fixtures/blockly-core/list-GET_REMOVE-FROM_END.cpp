#include <iostream>
#include <vector>

using namespace std;

int main() {
    vector<int> a = {3, 1, 3, 2};
    int paimtas = a[(int) a.size() - 2];
    a.erase(a.begin() + (int) a.size() - 2);
    cout << paimtas << "\n";
    cout << "[";
    for (int i = 0; i < a.size(); ++i) {
        if (i > 0) cout << ", ";
        cout << a[i];
    }
    cout << "]" << "\n";
    return 0;
}
