#include <iostream>
#include <vector>
using namespace std;

int main(){vector<int> a={1,2,3};vector<int> b(a.begin()+1,a.end());b[0]=7;cout<<a[1]<<" "<<b[0];return 0;}
